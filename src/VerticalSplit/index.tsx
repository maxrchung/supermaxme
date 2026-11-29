import { createSignal, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import styles from "./styles.module.css";

export interface VerticalSplitProps {
  top: JSX.Element;
  bottom: JSX.Element;
  initial?: number;
}

const clamp = (n: number) => Math.min(0.9, Math.max(0.1, n));

export default function VerticalSplit(props: VerticalSplitProps) {
  const [ratio, setRatio] = createSignal(clamp(props.initial ?? 0.5));
  const topPaneId = createUniqueId();
  let containerRef!: HTMLDivElement;

  const updateSplit = (clientY: number) => {
    const rect = containerRef.getBoundingClientRect();
    const next = (clientY - rect.top) / rect.height;
    setRatio(clamp(next));
  };

  const onPointerDown = (
    e: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplit(e.clientY);
  };

  const onPointerMove = (
    e: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateSplit(e.clientY);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.01 : 0.1;

    switch (e.key) {
      case "ArrowUp":
        setRatio((r) => clamp(r - step));
        break;
      case "ArrowDown":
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
        id={topPaneId}
        class={styles.split}
        style={{ height: `${ratio() * 100}%` }}
      >
        {props.top}
      </div>

      <div class={styles.split} style={{ height: `${(1 - ratio()) * 100}%` }}>
        {props.bottom}
      </div>

      <div
        class={styles.splitter}
        style={{ top: `${ratio() * 100}%` }}
        role="separator"
        tabindex={0}
        aria-orientation="horizontal"
        aria-valuenow={Math.round(ratio() * 100)}
        aria-valuemin={10}
        aria-valuemax={90}
        aria-label="Resize panels"
        aria-controls={topPaneId}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
