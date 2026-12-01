import { createSignal, createUniqueId } from "solid-js";
import styles from "./App.module.css";
import HorizontalSplit from "./HorizontalSplit";
import VerticalSplit from "./VerticalSplit";

const VOLUME_STORAGE_KEY = "volume";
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
  const playlistId = createUniqueId();
  let seeking = false;
  let video!: HTMLVideoElement;

  return (
    <main>
      <div class={styles.titleBar}>supermaxme v0.0.1</div>

      <div class={styles.toolBar}>
        <button onClick={() => {
          video.pause();
          video.currentTime = 0;
          setStatus("stopped");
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

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume()}
          aria-label="Volume"
          aria-valuetext={`${Math.round(volume() * 100)}%`}
          onInput={(e) => setVolume(clamp(Number(e.currentTarget.value)))}
          onChange={(e) => {
            localStorage.setItem(
              VOLUME_STORAGE_KEY,
              String(clamp(Number(e.currentTarget.value))),
            );
          }}
        />

        <input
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

      <div class={styles.content}>
        <HorizontalSplit
          left={
            <VerticalSplit
              top={
                <div class={styles.playlist}>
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
                          <th class={styles.playing}>
                            Playing
                          </th>

                          <th>Artist</th>

                          <th>Title</th>

                          <th class={styles.duration}>
                            Duration
                          </th>

                          <th class={styles.filler} aria-hidden="true" />
                        </tr>
                      </thead>

                      <tbody>
                        <tr
                          onDblClick={() => {
                            video.currentTime = 0;
                            video.play();
                          }}
                        >
                          <td class={styles.playing}>
                            {status() === "playing" ? "▶" : status() === "paused" ? "⏸" : ""}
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
              }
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
              <video
                src="supermaxme.mp4"
                ref={video}
                loop
                playsinline
                disablepictureinpicture
                disableremoteplayback
                // More natural easing
                prop:volume={volume() <= 0 ? 0 : (0.99 * volume() + 0.01) ** 2.5}
                onDurationChange={(e) => {
                  const next = e.currentTarget.duration;
                  setDuration(Number.isFinite(next) ? next : 0);
                }}
                onTimeUpdate={(e) => {
                  if (!seeking) setCurrentTime(e.currentTarget.currentTime);
                }}
                onPlay={() => setStatus("playing")}
                onPause={() => {
                  if (status() === "playing") setStatus("paused");
                }}
              />
            </div>
          }
          initial={0.3}
        />
      </div>
    </main>
  );
}
