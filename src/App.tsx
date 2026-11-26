import HorizontalSplit from "./HorizontalSplit";
import VerticalSplit from "./VerticalSplit";

export default function App() {
  return (
    <main>
      <HorizontalSplit left="hello" right="world" initial={0.2} />
      <VerticalSplit top="top" bottom="bottom" initial={0.3} />
    </main>
  );
}
