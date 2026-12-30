import { create } from "zustand";
import type { SectionId } from "@/config/project";
import { cue } from "@/features/audio/sound";
type Destination = SectionId | null;
export const useGameplay = create(() => ({
  inputEnabled: true,
  paused: false,
  day: "Auto",
  guide: false,
  resetRequested: false,
  nearby: null as Destination,
  opened: null as Destination,
  browsing: false,
  visited: [] as SectionId[],
  speed: 1,
  volume: 0.38,
  effects: 0.6,
}));
export const requestReset = () =>
  useGameplay.setState({ resetRequested: true, browsing: false, nearby: null, opened: null });
export function updateNearby(nearby: Destination) {
  const state = useGameplay.getState();
  if (state.nearby !== nearby)
    useGameplay.setState({ nearby, opened: state.browsing ? state.opened : null });
}
export function interact() {
  const s = useGameplay.getState();
  if (s.inputEnabled && s.nearby && !s.opened && !s.resetRequested && !s.paused && !s.guide) {
    cue("open", s.effects);
    useGameplay.setState({
      opened: s.nearby,
      visited: s.visited.includes(s.nearby) ? s.visited : [...s.visited, s.nearby],
    });
  }
}
export function closeDestination() {
  cue("close", useGameplay.getState().effects);
  useGameplay.setState({ opened: null, browsing: false });
}
export function pause(paused: boolean) {
  cue(paused ? "open" : "close", useGameplay.getState().effects);
  useGameplay.setState({ paused });
}

export function browseMap() {
  const s = useGameplay.getState();
  if (!s.inputEnabled || s.paused || s.guide || s.opened || s.resetRequested) return;
  cue("open", s.effects);
  useGameplay.setState({ opened: s.nearby ?? "INTRODUCTION", browsing: true });
}

// Keep high-frequency map coordinates outside the React gameplay subscriptions.
export const locator = create<{ x: number; z: number } | null>(() => null);
