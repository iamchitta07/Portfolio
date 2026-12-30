import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { FaPersonRunning, FaRegEye } from "react-icons/fa6";
import { interact, useGameplay } from "@/stores/gameplay";
import { labels } from "@/features/portfolio/content";

// Sampled directly by Rapier so pointer movement doesn't rerender the scene.
export const stick = { x: 0, y: 0, sprint: false };
export function TouchControls() {
  const nearby = useGameplay((s) => (s.guide ? null : s.nearby));
  const [running, setRunning] = useState(false);
  const thumb = useRef<HTMLSpanElement>(null);
  const pointer = useRef<number | null>(null);
  function release() {
    pointer.current = null;
    stick.x = stick.y = 0;
    if (thumb.current) thumb.current.style.transform = "";
  }
  useLayoutEffect(() => {
    function clear() {
      release();
      stick.sprint = false;
      setRunning(false);
    }
    window.addEventListener("blur", clear);
    window.addEventListener("resize", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("blur", clear);
      window.removeEventListener("resize", clear);
      document.removeEventListener("visibilitychange", clear);
      release();
      stick.sprint = false;
    };
  }, []);
  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== pointer.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const distance = Math.hypot(x, y),
      radius = r.width * 0.33;
    const scale = Math.min(1, radius / Math.max(1, distance));
    thumb.current!.style.transform = "translate(" + x * scale + "px," + y * scale + "px)";
    const force =
      Math.max(0, Math.min(1, (distance / radius - 0.16) / 0.84)) / Math.max(1, distance);
    stick.x = x * force;
    stick.y = -y * force;
  }
  return (
    <>
      <div
        className="joystick"
        role="group"
        aria-label="Movement joystick"
        onPointerDown={(e) => {
          if (pointer.current !== null || e.button !== 0) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onLostPointerCapture={(e) => {
          if (pointer.current === e.pointerId) release();
        }}
      >
        <span ref={thumb} />
      </div>
      <div className="touch-actions">
        {nearby && (
          <button className="view-location" onClick={interact} aria-haspopup="dialog">
            <FaRegEye />
            View {labels[nearby]}
          </button>
        )}
        <button
          aria-pressed={running}
          onClick={(e) => {
            stick.sprint = !running;
            setRunning(!running);
            e.currentTarget.blur();
          }}
        >
          <FaPersonRunning />
          Sprint
        </button>
      </div>
    </>
  );
}
