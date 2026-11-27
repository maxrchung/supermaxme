import styles from "./App.module.css";
import HorizontalSplit from "./HorizontalSplit";
import VerticalSplit from "./VerticalSplit";

export default function App() {
  return (
    <main class={styles.main}>
      <HorizontalSplit
        left={<VerticalSplit top="metadata" bottom="image" initial={0.5} />}
        right="video"
        initial={0.3}
      />
    </main>
  );
}
