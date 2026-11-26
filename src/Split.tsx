import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import styles from "./split.module.css";

export interface SplitProps {
  left: JSX.Element;
  right: JSX.Element;
  initial?: number;
}

export default function Split(props: SplitProps) {
  const [ratio, setRatio] = createSignal(props.initial ?? 0.5);
  let containerRef!: HTMLDivElement;

  const updateSplit = (clientX: number) => {
    const rect = containerRef.getBoundingClientRect();
    const next = (clientX - rect.left) / rect.width;
    setRatio(Math.min(0.9, Math.max(0.1, next)));
  };

  const onPointerDown = (e: PointerEvent & { currentTarget: HTMLDivElement }) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplit(e.clientX);
  };

  const onPointerMove = (e: PointerEvent & { currentTarget: HTMLDivElement }) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateSplit(e.clientX);
  };

  return (
    <div class={styles.container} ref={containerRef}>
      <div class={styles.split} style={{ width: `${ratio() * 100}%` }}>
        {props.left}
      </div>

      <div class={styles.split} style={{ width: `${(1 - ratio()) * 100}%` }}>
        {props.right}
      </div>

      <div
        class={styles.splitter}
        style={{ left: `${ratio() * 100}%` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      />
    </div>
  );
}
