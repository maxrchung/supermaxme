import { createEffect, createSignal, createUniqueId } from "solid-js";
import styles from "./App.module.css";
import Spectrum from "./Spectrum";
import {
  CloseIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PreviousIcon,
  RandomIcon,
  StopIcon,
} from "./icons";

const VOLUME_STORAGE_KEY = "volume";
const PLAYING_TITLE = "Jondi & Spesh - MAX 300 (Super-Max-Me Mix) [supermaxme]";
const clamp = (n: number) => Math.min(1, Math.max(0, n));

const formatTime = (seconds: number) => {
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

export default function App() {
  let initialVolume = 1;
  try {
    const raw = localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw?.trim()) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) initialVolume = clamp(parsed);
    }
  } catch {
    // Fall back to default volume.
  }

  const [volume, setVolume] = createSignal(initialVolume);
  const [currentTime, setCurrentTime] = createSignal(0);
  const [duration, setDuration] = createSignal(0);
  const [status, setStatus] = createSignal<"stopped" | "playing" | "paused">("stopped");
  const [selected, setSelected] = createSignal(false);
  const [audioManaged, setAudioManaged] = createSignal(false);
  const easedVolume = () => (volume() <= 0 ? 0 : (0.99 * volume() + 0.01) ** 2.5);
  const playlistId = createUniqueId();
  let seeking = false;
  let video!: HTMLVideoElement;

  createEffect(
    () => (status() === "stopped" ? "supermaxme v0.0.1" : PLAYING_TITLE),
    (title) => {
      document.title = title;
    },
  );

  createEffect(
    () => status() === "playing",
    (playing) => {
      if (!playing) return;
      let rafId = 0;
      const tick = () => {
        if (!seeking && video && !video.seeking) setCurrentTime(video.currentTime);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    },
  );

  return (
    <main>
      <div class={styles.titleBar}>
        <img src="favicon.png" alt="" width={16} height={16} />
        <h1 class={styles.title}>
          {status() === "stopped" ? "supermaxme v0.0.1" : PLAYING_TITLE}
        </h1>

        <a
          class={styles.close}
          href="https://github.com/maxrchung/supermaxme"
          aria-label="Close"
          title="Close"
        >
          <CloseIcon />
        </a>
      </div>

      <div class={styles.toolBar} role="toolbar" aria-label="Playback controls">
        <div class={styles.controls}>
          <button
            type="button"
            aria-label="Stop"
            title="Stop"
            onClick={() => {
              video.pause();
              video.currentTime = 0;
              setStatus("stopped");
            }}
          >
            <StopIcon />
          </button>

          <button
            type="button"
            aria-label="Play"
            title="Play"
            onClick={() => {
              video.play().catch(() => { });
            }}
          >
            <PlayIcon />
          </button>

          <button
            type="button"
            aria-label="Pause"
            title="Pause"
            onClick={() => {
              video.pause();
            }}
          >
            <PauseIcon />
          </button>

          <button
            type="button"
            aria-label="Previous"
            title="Previous"
            onClick={() => {
              video.currentTime = 0;
            }}
          >
            <PreviousIcon />
          </button>

          <button
            type="button"
            aria-label="Next"
            title="Next"
            onClick={() => {
              video.currentTime = 0;
            }}
          >
            <NextIcon />
          </button>

          <button
            type="button"
            aria-label="Random"
            title="Random"
            onClick={() => {
              video.currentTime = 0;
            }}
          >
            <RandomIcon />
          </button>

          <Spectrum
            getVideo={() => video}
            status={status()}
            volume={easedVolume()}
            onConnect={() => setAudioManaged(true)}
          />
        </div>

        <div class={styles.sliders}>
          <input
            class={styles.volume}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume()}
            aria-label="Volume"
            aria-valuetext={`${Math.round(volume() * 100)}%`}
            onInput={(e) => setVolume(clamp(Number(e.currentTarget.value)))}
            onChange={(e) => {
              try {
                localStorage.setItem(
                  VOLUME_STORAGE_KEY,
                  String(clamp(Number(e.currentTarget.value))),
                );
              } catch {
                // Ignore storage errors.
              }
            }}
          />

          <input
            class={styles.seek}
            type="range"
            min={0}
            max={duration()}
            step="any"
            value={currentTime()}
            aria-label="Seek"
            aria-valuetext={
              duration() > 0
                ? `${formatTime(currentTime())} of ${formatTime(duration())}`
                : formatTime(currentTime())
            }
            onPointerDown={() => {
              seeking = true;
            }}
            onPointerUp={() => {
              seeking = false;
            }}
            onPointerCancel={() => {
              seeking = false;
            }}
            onInput={(e) => setCurrentTime(Number(e.currentTarget.value))}
            onChange={(e) => {
              seeking = false;
              const next = Number(e.currentTarget.value);
              if (Number.isFinite(video.duration)) {
                video.currentTime = next;
              }
              setCurrentTime(next);
            }}
          />
        </div>
      </div>

      <div class={styles.content}>
        <div
          class={styles.playlist}
          onPointerDown={(e) => {
            const cell = (e.target as Element).closest("tbody td");
            setSelected(Boolean(cell && !cell.classList.contains(styles.filler)));
          }}
        >
          <div class={styles.tabs}>
            <div id={playlistId} class={styles.tab}>
              Default Playlist
            </div>
          </div>

          <div
            class={styles.tableWrapper}
            tabindex={0}
            role="region"
            aria-labelledby={playlistId}
          >
            <table>
              <thead>
                <tr>
                  <th class={styles.playing} scope="col">
                    Playing
                  </th>

                  <th scope="col">Artist</th>

                  <th scope="col">Title</th>

                  <th class={styles.duration} scope="col">
                    Duration
                  </th>

                  <th class={styles.filler} aria-hidden="true" />
                </tr>
              </thead>

              <tbody>
                <tr
                  class={selected() ? styles.selected : undefined}
                  tabindex={0}
                  onDblClick={(e) => {
                    if ((e.target as Element).closest(`.${styles.filler}`)) return;
                    video.currentTime = 0;
                    video.play().catch(() => { });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setSelected(true);
                      video.currentTime = 0;
                      video.play().catch(() => { });
                    } else if (e.key === " ") {
                      e.preventDefault();
                      setSelected((prev) => !prev);
                    }
                  }}
                >
                  <td class={styles.playing}>
                    {status() === "playing" ? (
                      <PlayIcon label="Playing" />
                    ) : status() === "paused" ? (
                      <PauseIcon label="Paused" />
                    ) : null}
                  </td>

                  <td>Jondi &amp; Spesh</td>

                  <td>MAX 300 (Super-Max-Me Mix)</td>

                  <td class={styles.duration}>
                    {duration() > 0 ? formatTime(duration()) : ""}
                  </td>

                  <td class={styles.filler} aria-hidden="true" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class={[styles.media, styles.artwork]}>
          <img
            src="supermaxme.png"
            alt="MAX 300 (Super-Max-Me Mix) album artwork"
            width={512}
            height={512}
            fetchpriority="high"
          />
        </div>

        <div class={[styles.media, styles.video]}>
          <video
            src="supermaxme.mp4"
            ref={video}
            preload="metadata"
            loop
            playsinline
            disablepictureinpicture
            disableremoteplayback
            // More natural easing
            prop:volume={audioManaged() ? 1 : easedVolume()}
            onDurationChange={(e) => {
              const next = e.currentTarget.duration;
              setDuration(Number.isFinite(next) ? next : 0);
            }}
            onTimeUpdate={(e) => {
              if (!seeking && !e.currentTarget.seeking) {
                setCurrentTime(e.currentTarget.currentTime);
              }
            }}
            onPlay={() => setStatus("playing")}
            onPause={() => {
              if (status() === "playing") setStatus("paused");
            }}
          />
        </div>
      </div>

      <div class={styles.statusBar}>
        {status() === "stopped"
          ? "Playback stopped."
          : `AAC | 131 kbps | 44100 Hz | stereo | ${formatTime(currentTime())} / ${formatTime(duration())}`}
      </div>
    </main>
  );
}
