import { createEffect, onCleanup } from "solid-js";
import styles from "./styles.module.css";

export interface SpectrumProps {
  getVideo: () => HTMLVideoElement | undefined;
  onConnect?: () => void;
  status: "stopped" | "playing" | "paused";
  volume: number;
}

const BAR_WIDTH = 3;
const BAR_GAP = 1;
const BAR_STEP = BAR_WIDTH + BAR_GAP;
const MIN_FREQ = 50;
const MAX_FREQ = 18000;
const FFT_SIZE = 4096;
const MIN_DB = -65;
const MAX_DB = -5;
const REFERENCE_BARS = 24;

const dbToPower = (db: number) => (Number.isFinite(db) ? 10 ** (db / 10) : 0);

export default function Spectrum(props: SpectrumProps) {
  let canvas!: HTMLCanvasElement;
  let observer: ResizeObserver | undefined;
  let ctx: CanvasRenderingContext2D | null = null;
  let audioCtx: AudioContext | undefined;
  let analyser: AnalyserNode | undefined;
  let gainNode: GainNode | undefined;
  let freqData: Float32Array<ArrayBuffer> | undefined;

  let cssWidth = 0;
  let cssHeight = 0;
  let barCount = 0;
  let barLevels = new Float32Array(0);
  let barGradient: CanvasGradient | null = null;
  let isPlaying = false;
  let rafId = 0;

  const drawBars = () => {
    if (!ctx || cssWidth <= 0 || cssHeight <= 0) return;
    ctx.clearRect(0, 0, cssWidth, cssHeight);
    if (!barGradient) return;
    ctx.fillStyle = barGradient;
    for (let i = 0; i < barCount; i++) {
      const h = Math.round(barLevels[i] * cssHeight);
      if (h > 0) {
        ctx.fillRect(i * BAR_STEP, cssHeight - h, BAR_WIDTH, h);
      }
    }
  };

  const resize = () => {
    if (!canvas) return;
    const nextCssW = Math.floor(canvas.clientWidth);
    const nextCssH = Math.floor(canvas.clientHeight);
    if (nextCssW <= 0 || nextCssH <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const backingW = Math.max(1, Math.round(nextCssW * dpr));
    const backingH = Math.max(1, Math.round(nextCssH * dpr));
    if (
      nextCssW === cssWidth &&
      nextCssH === cssHeight &&
      canvas.width === backingW &&
      canvas.height === backingH
    ) {
      return;
    }

    cssWidth = nextCssW;
    cssHeight = nextCssH;
    canvas.width = backingW;
    canvas.height = backingH;

    ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nextBarCount = Math.max(1, Math.floor((cssWidth + BAR_GAP) / BAR_STEP));
    if (nextBarCount !== barCount) {
      const nextLevels = new Float32Array(nextBarCount);
      if (barCount > 0) {
        for (let i = 0; i < nextBarCount; i++) {
          const pos = (i / Math.max(1, nextBarCount - 1)) * Math.max(0, barCount - 1);
          const lo = Math.floor(pos);
          const hi = Math.min(barCount - 1, lo + 1);
          const t = pos - lo;
          nextLevels[i] = barLevels[lo] * (1 - t) + barLevels[hi] * t;
        }
      }
      barCount = nextBarCount;
      barLevels = nextLevels;
    }

    const rootStyles = getComputedStyle(document.documentElement);
    const topColor = rootStyles.getPropertyValue("--text").trim() || "#fff1f4";
    const bottomColor = rootStyles.getPropertyValue("--accent-light").trim() || "#f25565";
    const gradient = ctx.createLinearGradient(0, 0, 0, cssHeight);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);
    barGradient = gradient;

    drawBars();
  };

  const ensureAudio = () => {
    if (analyser) return true;
    const video = props.getVideo();
    if (!video) return false;
    try {
      audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(video);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = 0.72;
      freqData = new Float32Array(analyser.frequencyBinCount);
      gainNode = audioCtx.createGain();
      gainNode.gain.value = props.volume;
      source.connect(analyser);
      analyser.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      props.onConnect?.();
      return true;
    } catch {
      audioCtx?.close().catch(() => { });
      audioCtx = undefined;
      analyser = undefined;
      gainNode = undefined;
      freqData = undefined;
      return false;
    }
  };

  const tick = () => {
    rafId = 0;
    if (!isPlaying || !analyser || !freqData || !audioCtx) return;

    analyser.getFloatFrequencyData(freqData);

    const nyquist = audioCtx.sampleRate / 2;
    const maxFreq = Math.min(MAX_FREQ, nyquist);
    const ratio = maxFreq / MIN_FREQ;
    const binCount = freqData.length;
    const hzPerBin = nyquist / binCount;
    const widthScale = barCount / REFERENCE_BARS;

    for (let i = 0; i < barCount; i++) {
      const f0 = MIN_FREQ * ratio ** (i / barCount);
      const f1 = MIN_FREQ * ratio ** ((i + 1) / barCount);
      const startBin = Math.max(1, f0 / hzPerBin);
      const endBin = Math.min(binCount - 1, f1 / hzPerBin);
      const span = endBin - startBin;

      let power = 0;
      if (span < 1) {
        const mid = (startBin + endBin) * 0.5;
        const lo = Math.floor(mid);
        const hi = Math.min(binCount - 1, lo + 1);
        const t = mid - lo;
        power = (dbToPower(freqData[lo]) * (1 - t) + dbToPower(freqData[hi]) * t) * span;
      } else {
        const first = Math.floor(startBin);
        const last = Math.min(binCount - 1, Math.floor(endBin));
        for (let b = first; b <= last; b++) {
          const overlap = Math.min(b + 1, endBin) - Math.max(b, startBin);
          if (overlap > 0) {
            power += dbToPower(freqData[b]) * overlap;
          }
        }
      }

      const normalizedPower = power * widthScale;
      const db = normalizedPower > 0 ? 10 * Math.log10(normalizedPower) : -Infinity;
      barLevels[i] = Math.min(1, Math.max(0, (db - MIN_DB) / (MAX_DB - MIN_DB)));
    }

    drawBars();
    rafId = requestAnimationFrame(tick);
  };

  createEffect(
    () => props.volume,
    (v) => {
      if (gainNode && audioCtx) {
        gainNode.gain.setTargetAtTime(v, audioCtx.currentTime, 0.01);
      }
    },
  );

  createEffect(
    () => props.status,
    (status) => {
      isPlaying = status === "playing";
      if (status === "playing") {
        if (ensureAudio() && audioCtx?.state === "suspended") {
          audioCtx.resume().catch(() => { });
        }
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (status === "stopped") {
          barLevels.fill(0);
          drawBars();
        }
      }
    },
  );

  onCleanup(() => {
    observer?.disconnect();
    if (rafId) cancelAnimationFrame(rafId);
    audioCtx?.close().catch(() => { });
  });

  return (
    <canvas
      class={styles.spectrum}
      aria-hidden="true"
      ref={(el) => {
        canvas = el;
        observer?.disconnect();
        observer = new ResizeObserver(resize);
        observer.observe(el);
        resize();
      }}
    />
  );
}
