import { FaBars, FaVolumeXmark, FaChevronDown } from "react-icons/fa6";
import { project } from "@/config/project";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { browseMap, useGameplay, interact, pause } from "@/stores/gameplay";
import { cue, unlock, mix, visibility, stopAudio } from "@/features/audio/sound";
import type { WorldMetadata } from "@/lib/world-metadata";
import { labels, type Portfolio } from "@/features/portfolio/content";
import { Minimap, Atlas, Socials } from "@/features/portfolio/Atlas";
import { TouchControls } from "@/features/input/TouchControls";
import { requestReset } from "@/stores/gameplay";

const guideKey = "outpost-guide-v1";
const controls = [
  ["WASD / ↑↓←→", "Walk"],
  ["Shift + move", "Run"],
  ["Mouse wheel", "Zoom"],
  ["Drag", "Pan"],
  ["E / click", "Open a nearby location"],
  ["M", "Open the map"],
  ["R", "Return to the gate"],
  ["Esc", "Pause or close the map"],
];

function play() {
  const s = useGameplay.getState();
  unlock(s.volume);
  cue("close", s.effects);
  try {
    localStorage.setItem(guideKey, "yes");
  } catch {}
  useGameplay.setState({ guide: false, inputEnabled: true, resetRequested: true });
}
function Guide({ touch }: { touch: boolean }) {
  const [practice, setPractice] = useState(false);
  const [tried, setTried] = useState(new Set<number>());
  useEffect(() => {
    if (!practice) return;
    const mark = (i: number) => setTried((prev) => (prev.has(i) ? prev : new Set([...prev, i])));
    const key = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (/^(Key[WASD]|Arrow)/.test(e.code)) {
        mark(0);
        if (e.shiftKey) mark(1);
      }
      if (e.code === "KeyR") mark(6);
    };
    const wheel = () => mark(2);
    const drag = (e: PointerEvent) => {
      if (e.buttons === 1) mark(3);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel);
    window.addEventListener("pointermove", drag);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("pointermove", drag);
    };
  }, [practice]);
  return (
    <section className={"guide parchment " + (practice ? "practice" : "")} aria-label="Controls">
      <small>THE LAND OF SAND　 /　 FIELD GUIDE</small>
      <h2>{practice ? "Try the controls" : "Before you set out"}</h2>
      {!practice && (
        <p>
          Follow the glowing diamonds. {touch ? "Tap View" : "Press E"} at each landmark to explore
          Chittajit’s portfolio and mark your visit.
        </p>
      )}
      <dl>
        {(touch
          ? [
              ["Joystick", "Drag to walk"],
              ["Sprint", "Tap to toggle"],
              ["Pinch / drag", "Zoom / pan"],
              ["View", "Open a nearby stop"],
              ["Minimap", "Browse all stops"],
              ["☰", "Pause or reset"],
            ]
          : controls
        ).map(([key, action], i) => (
          <div key={key}>
            <dt>
              {!touch && tried.has(i) ? "✓ " : ""}
              {key}
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
      {!practice && (
        <a className="reader-link" href="/portfolio">
          Read the portfolio without 3D
        </a>
      )}
      <div className="actions">
        {!practice && (
          <button
            onClick={() => {
              unlock(useGameplay.getState().volume);
              setPractice(true);
              useGameplay.setState({ inputEnabled: true });
            }}
          >
            Practice
          </button>
        )}
        <button onClick={play}>{practice ? "Finish practice" : "Start exploring"} →</button>
      </div>
    </section>
  );
}

function Music() {
  const level = useGameplay((s) => s.volume);
  const last = useRef(0.38);
  const label = level ? "Mute music" : "Play music";
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let step = 0;
    const timer = setInterval(() => {
      if (document.hidden || media.matches) {
        document.title = project.title;
        return;
      }
      const trail = Array.from("🐫..🌴.......🌴....🐫");
      const frame = step++ % 28;
      document.title =
        frame < 10
          ? project.title
          : trail
              .slice(frame - 10)
              .concat(trail.slice(0, frame - 10))
              .join("") +
            " " +
            project.title;
    }, 500);
    return () => {
      clearInterval(timer);
      document.title = project.title;
    };
  }, []);
  return (
    <button
      className="music"
      aria-label={label}
      title={label}
      onClick={(e) => {
        if (level) last.current = level;
        const value = level ? 0 : last.current;
        useGameplay.setState({ volume: value });
        unlock(value);
        if (e.detail) e.currentTarget.blur();
      }}
    >
      {level ? (
        <span aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <FaVolumeXmark aria-hidden />
      )}
    </button>
  );
}
function PauseMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { speed, volume: level, effects } = useGameplay();
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="parchment pause"
      aria-label="Paused"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        pause(false);
      }}
    >
      <small>THE LAND OF SAND</small>
      <h2>Journey paused</h2>
      <label>
        Music & ambience · {Math.round(level * 100)}%
        <input
          type="range"
          min="0"
          max="1"
          step=".01"
          value={level}
          onChange={(e) => {
            const value = +e.target.value;
            useGameplay.setState({ volume: value });
            unlock(value);
          }}
        />
      </label>
      <label>
        Sound effects · {Math.round(effects * 100)}%
        <input
          type="range"
          min="0"
          max="1"
          step=".01"
          value={effects}
          onChange={(e) => useGameplay.setState({ effects: +e.target.value })}
        />
      </label>
      <label>
        Movement speed · {speed.toFixed(2)}×
        <input
          type="range"
          min=".5"
          max="1.5"
          step=".05"
          value={speed}
          onChange={(e) => useGameplay.setState({ speed: +e.target.value })}
        />
      </label>
      <label>
        Time of day{" "}
        <span className="time-choice">
          <select
            value={useGameplay.getState().day}
            onChange={(e) => useGameplay.setState({ day: e.target.value })}
          >
            {["Auto", "Morning", "Sunset", "Night"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <FaChevronDown aria-hidden />
        </span>
      </label>
      <Socials />
      <a href="/portfolio" className="reader-link">
        Read the portfolio without 3D
      </a>
      <button
        className="return-gate"
        onClick={() => {
          requestReset();
          pause(false);
        }}
      >
        Return to the gate
      </button>
      <div className="actions">
        <button
          onClick={() => {
            pause(false);
            useGameplay.setState({ guide: true, inputEnabled: false });
          }}
        >
          Controls
        </button>
        <button onClick={() => pause(false)}>Continue →</button>
      </div>
    </dialog>
  );
}

export function DestinationUI({ meta, data }: { meta: WorldMetadata; data: Portfolio }) {
  const hud = useRef<HTMLDivElement>(null);
  const previous = useRef("");
  const [touch, setTouch] = useState(false);
  useLayoutEffect(() => {
    const query = matchMedia("(any-pointer: coarse), (max-width: 760px)");
    const sync = () => setTouch(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const { nearby, opened, inputEnabled: enabled, paused, guide } = useGameplay();
  useLayoutEffect(() => {
    const current = paused
      ? "pause"
      : opened
        ? useGameplay.getState().browsing
          ? "map"
          : "landmark"
        : guide
          ? "guide"
          : "";
    if (previous.current && current !== previous.current && !paused && !opened) {
      const selector = guide
        ? ".guide button"
        : previous.current === "pause"
          ? ".menu-toggle"
          : previous.current === "map"
            ? ".minimap"
            : previous.current === "landmark"
              ? ".destination-prompt,.view-location"
              : ".play-focus";
      (
        hud.current?.querySelector<HTMLElement>(selector) ??
        hud.current?.querySelector<HTMLElement>(".play-focus")
      )?.focus({ preventScroll: true });
    }
    previous.current = current;
  }, [guide, opened, paused]);
  useLayoutEffect(() => {
    let first = true;
    try {
      first = !localStorage.getItem(guideKey);
    } catch {}
    const audioKey = "outpost-audio-v1";
    try {
      const saved = JSON.parse(localStorage.getItem(audioKey) ?? "null");
      if (
        saved &&
        [saved.volume, saved.effects].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
      ) {
        useGameplay.setState({ volume: saved.volume, effects: saved.effects });
      }
    } catch {}
    useGameplay.setState({ guide: first, inputEnabled: !first });
    const unsubscribe = useGameplay.subscribe((state, previous) => {
      const { volume, effects, paused, opened } = state;
      mix(paused || !!opened, effects);
      if (volume !== previous.volume || effects !== previous.effects) {
        try {
          localStorage.setItem(audioKey, JSON.stringify({ volume, effects }));
        } catch {}
      }
    });
    const start = () => {
      unlock(useGameplay.getState().volume);
      window.removeEventListener("keydown", start);
      window.removeEventListener("pointerdown", start);
    };
    window.addEventListener("keydown", start);
    window.addEventListener("pointerdown", start);
    const esc = (e: KeyboardEvent) => {
      if (e.code === "KeyM" && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey) browseMap();
      if (e.code !== "Escape" || e.repeat) return;
      const s = useGameplay.getState();
      if (s.opened || s.paused) return;
      e.preventDefault();
      if (s.guide) {
        play();
        return;
      }
      pause(true);
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", esc);
    return () => {
      unsubscribe();
      stopAudio();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", esc);
      window.removeEventListener("keydown", start);
      window.removeEventListener("pointerdown", start);
    };
  }, []);
  return (
    <div ref={hud} className={touch ? "touch-hud" : "desktop-hud"}>
      <span className="sr-only play-focus" tabIndex={-1}>
        Explore with arrow keys. Press M for the map or Escape for settings.
      </span>
      <Music />
      {!guide && !paused && !opened && <Minimap meta={meta} />}
      {!guide && (
        <button
          className="music menu-toggle"
          title="Pause menu"
          aria-label="Pause menu"
          aria-haspopup="dialog"
          onClick={(e) => {
            e.currentTarget.blur();
            pause(true);
          }}
        >
          <FaBars aria-hidden />
        </button>
      )}
      {guide && <Guide touch={touch} />}
      {touch && enabled && !paused && !opened && <TouchControls key={String(guide)} />}
      {paused && <PauseMenu />}
      <div aria-live="polite" className="interaction-slot">
        {!touch && enabled && nearby && !guide && !paused && !opened && (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-keyshortcuts="E"
            onClick={interact}
            className="destination-prompt"
          >
            <kbd>E</kbd> {labels[nearby]}
          </button>
        )}
      </div>
      {opened && <Atlas meta={meta} section={opened} data={data} />}
    </div>
  );
}
