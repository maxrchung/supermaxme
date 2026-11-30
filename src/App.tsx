import styles from "./App.module.css";
import HorizontalSplit from "./HorizontalSplit";
import VerticalSplit from "./VerticalSplit";

export default function App() {
  let video!: HTMLVideoElement;

  return (
    <main>
      <div class={styles.titleBar}>supermaxme</div>

      <div class={styles.toolBar}>
        <button onClick={() => {
          video.pause();
          video.currentTime = 0;
        }}>
          Stop
        </button>

        <button onClick={() => {
          video.play();
        }}>
          Play
        </button>

        <button onClick={() => {
          video.pause();
        }}>
          Pause
        </button>

        <button onClick={() => {
          video.currentTime = 0;
        }}>
          Previous
        </button>

        <button onClick={() => {
          video.currentTime = 0;
        }}>
          Next
        </button>

        <button onClick={() => {
          video.currentTime = 0;
        }}>
          Random
        </button>

        <input type="range" min={0} max={1} step={0.01} onInput={(e) => {
          video.volume = Number(e.target.value);
        }} />

        <input type="range" min={0} max={1} step={0.01} onChange={(e) => {
          video.currentTime = Number(e.target.value) * video.duration;
        }} />
      </div>

      <div class={styles.content}>
        <HorizontalSplit
          left={
            <VerticalSplit
              top="metadata"
              bottom={
                <div class={styles.media}>
                  <img src="supermaxme.png" />
                </div>
              }
              initial={0.5}
            />
          }
          right={
            <div class={styles.media}>
              <video src="supermaxme.mp4" ref={video} loop />
            </div>
          }
          initial={0.3}
        />
      </div>
    </main>
  );
}
