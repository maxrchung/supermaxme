import styles from "./App.module.css";
import HorizontalSplit from "./HorizontalSplit";
import VerticalSplit from "./VerticalSplit";

export default function App() {
  return (
    <main class={styles.main}>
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
            <video src="supermaxme.mp4" />
          </div>
        }
        initial={0.3}
      />
    </main>
  );
}
