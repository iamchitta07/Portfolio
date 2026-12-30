let ambience: HTMLAudioElement | undefined;
const cues = new Map<string, HTMLAudioElement>();
let frame = 0;
let ducked = false;
let level = 0;
export function volume(value: number) {
  level = value;
  const track = ambience;
  if (!track) return;
  cancelAnimationFrame(frame);
  if (document.hidden || !value) {
    track.pause();
    track.volume = 0;
    return;
  }
  if (track.paused)
    void track.play().catch((error) => {
      if (track !== ambience || error.name === "AbortError") return;
      if (error.name === "NotAllowedError") {
        window.addEventListener("pointerdown", retry);
        window.addEventListener("keydown", retry);
      } else console.warn(error);
    });
  const from = track.volume,
    to = value * (ducked ? 0.48 : 1),
    start = performance.now();
  function fade(now: number) {
    const u = Math.min(1, Math.max(0, (now - start) / 320));
    track!.volume = from + (to - from) * u;
    if (u < 1) frame = requestAnimationFrame(fade);
  }
  frame = requestAnimationFrame(fade);
}
function retry() {
  window.removeEventListener("pointerdown", retry);
  window.removeEventListener("keydown", retry);
  volume(level);
}
export function unlock(value: number) {
  if (!ambience) {
    ambience = new Audio("/sounds/ambience.mp3");
    ambience.volume = 0;
    ambience.loop = true;
  }
  volume(value);
}
export function mix(menu: boolean, effects: number) {
  if (menu !== ducked) {
    ducked = menu;
    volume(level);
  }
  for (const clip of cues.values()) clip.volume = effects;
}
export function visibility() {
  if (document.hidden) for (const clip of cues.values()) clip.pause();
  volume(level);
}
export function cue(name: "open" | "close", level: number) {
  if (typeof Audio === "undefined" || document.hidden) return;
  for (const clip of cues.values()) clip.pause();
  if (!level) return;
  const effect = cues.get(name) ?? new Audio("/sounds/" + name + ".mp3");
  cues.set(name, effect);
  effect.currentTime = 0;
  effect.volume = level;
  void effect.play().catch((error) => {
    if (error.name !== "AbortError") console.warn(error);
  });
}
export function stopAudio() {
  window.removeEventListener("pointerdown", retry);
  window.removeEventListener("keydown", retry);
  cancelAnimationFrame(frame);
  ambience?.pause();
  ambience = undefined;
  for (const clip of cues.values()) clip.pause();
  cues.clear();
  ducked = false;
}
