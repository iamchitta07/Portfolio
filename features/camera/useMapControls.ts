import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { useGameplay } from "@/stores/gameplay";

export function useMapControls(enabled: boolean) {
  const canvas = useThree((s) => s.gl.domElement);
  const camera = useThree((s) => s.camera);
  const map = useMemo(
    () => ({ pan: new Vector3(), zoom: 1, dragging: false, last: new Vector3() }),
    [],
  );
  useLayoutEffect(() => {
    map.pan.setScalar(0);
    map.zoom = 1;
    if (!enabled) return;
    const fingers = new Map<number, PointerEvent>();
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || useGameplay.getState().paused) return;
      e.preventDefault();
      map.zoom = Math.max(
        0.58,
        Math.min(2.6, map.zoom * Math.exp(-0.0014 * e.deltaY * (e.deltaMode === 1 ? 16 : 1))),
      );
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || fingers.size >= 2) return;
      fingers.set(e.pointerId, e);
      canvas.setPointerCapture(e.pointerId);
      map.dragging = true;
      canvas.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      const prev = fingers.get(e.pointerId);
      if (!prev) return;
      fingers.set(e.pointerId, e);
      if (fingers.size === 2) {
        const other = Array.from(fingers.values()).find((p) => p.pointerId !== e.pointerId)!;
        const span = (p: PointerEvent) =>
          Math.max(12, Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY));
        map.zoom = Math.max(0.58, Math.min(2.6, (map.zoom * span(e)) / span(prev)));
        return;
      }
      const dx = (e.clientX - prev.clientX) / camera.zoom,
        dy = (e.clientY - prev.clientY) / camera.zoom;
      map.pan.x -= dx * Math.SQRT1_2 + dy;
      map.pan.z += dx * Math.SQRT1_2 - dy;
      map.pan.clampLength(0, 26);
    };
    const end = () => {
      fingers.clear();
      map.dragging = false;
      canvas.style.cursor = "";
    };
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    const release = (e: PointerEvent) => {
      fingers.delete(e.pointerId);
      if (!fingers.size) end();
    };
    canvas.addEventListener("lostpointercapture", release);
    window.addEventListener("blur", end);
    const unsub = useGameplay.subscribe((s) => {
      if (s.resetRequested) {
        map.pan.setScalar(0);
        map.zoom = 1;
      }
      if (s.paused || s.opened) end();
    });
    return () => {
      unsub();
      end();
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", release);
      window.removeEventListener("blur", end);
    };
  }, [enabled, canvas, camera, map]);
  return map;
}
