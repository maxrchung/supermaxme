import { createSignal } from "solid-js";
import styles from "./split.module.css"


export default function App() {
  const [left, setLeft] = createSignal(0.2);
  let containerRef!: HTMLDivElement;

  const updateSplit = (clientX: number) => {
    const rect = containerRef.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    setLeft(Math.min(0.95, Math.max(0.05, ratio)));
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
    <main>
      <div class={styles.container} ref={containerRef}>
        <div class={styles.left} style={{ width: `${left() * 100}%` }}>
          hello
        </div>

        <div class={styles.right} style={{ width: `${(1 - left()) * 100}%` }}>
          world
        </div>

        <div class={styles.splitter} style={{ left: `${left() * 100}%` }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} />
      </div>
    </main>
  );
}
