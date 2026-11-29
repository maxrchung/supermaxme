import { createSignal, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import styles from "./styles.module.css";

export interface HorizontalSplitProps {
  left: JSX.Element;
  right: JSX.Element;
  initial?: number;
}

const clamp = (n: number) => Math.min(0.9, Math.max(0.1, n));

export default function HorizontalSplit(props: HorizontalSplitProps) {
  const [ratio, setRatio] = createSignal(clamp(props.initial ?? 0.5));
  const leftPaneId = createUniqueId();
  let containerRef!: HTMLDivElement;

  const updateSplit = (clientX: number) => {
    const rect = containerRef.getBoundingClientRect();
    const next = (clientX - rect.left) / rect.width;
    setRatio(clamp(next));
  };

  const onPointerDown = (
    e: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplit(e.clientX);
  };

  const onPointerMove = (
    e: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateSplit(e.clientX);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.01 : 0.1;

    switch (e.key) {
      case "ArrowLeft":
        setRatio((r) => clamp(r - step));
        break;
      case "ArrowRight":
        setRatio((r) => clamp(r + step));
        break;
      case "Home":
        setRatio(0.1);
        break;
      case "End":
        setRatio(0.9);
        break;
      case "Enter":
        setRatio(clamp(props.initial ?? 0.5));
        break;
      default:
        return;
    }

    e.preventDefault();
  };

  return (
    <div class={styles.container} ref={containerRef}>
      <div
        id={leftPaneId}
        class={styles.split}
        style={{ width: `${ratio() * 100}%` }}
      >
        {props.left}
      </div>

      <div class={styles.split} style={{ width: `${(1 - ratio()) * 100}%` }}>
        {props.right}
      </div>

      <div
        class={styles.splitter}
        style={{ left: `${ratio() * 100}%` }}
        role="separator"
        tabindex={0}
        aria-orientation="vertical"
        aria-valuenow={Math.round(ratio() * 100)}
        aria-valuemin={10}
        aria-valuemax={90}
        aria-label="Resize panels"
        aria-controls={leftPaneId}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
