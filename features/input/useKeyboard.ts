import { useLayoutEffect, useRef } from "react";
import { interact, requestReset, useGameplay } from "@/stores/gameplay";

const bindings = [
  "KeyW",
  "KeyS",
  "KeyA",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "ShiftRight",
];
export function useKeyboard(active: boolean) {
  const keys = useRef(new Set<string>()).current;
  const enabled = useGameplay((s) => s.inputEnabled && !s.opened && !s.paused);
  useLayoutEffect(() => {
    keys.clear();
    if (!enabled || !active) return;
    const clear = () => keys.clear();
    const down = (e: KeyboardEvent) => {
      if (document.querySelector(".curtain:not(.ready)")) return;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.hidden) return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || e.target.closest("input,textarea,select,a,[role=textbox]"))
      )
        return;
      if (e.repeat) {
        if (keys.has(e.code) && e.code.startsWith("Arrow")) e.preventDefault();
        return;
      }
      if (e.code === "KeyR") {
        clear();
        requestReset();
      }
      if (e.code === "KeyE") {
        interact();
        return;
      }
      if (!bindings.includes(e.code)) return;
      if (e.code.startsWith("Arrow")) e.preventDefault();
      keys.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    document.addEventListener("focusin", clear);
    return () => {
      clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
      document.removeEventListener("focusin", clear);
    };
  }, [active, enabled, keys]);
  return keys;
}
