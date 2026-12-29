"use client";
import dynamic from "next/dynamic";
import { Component, useState, type ReactNode } from "react";
import { DesertMark } from "@/components/ui/DesertMark";

const View = dynamic(() => import("./ExperienceCanvas"), { ssr: false });

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error("Outpost initialization failed", error);
  }
  render() {
    return this.state.failed ? (
      <section className="curtain" role="alert">
        <DesertMark />
        <h1>Couldn’t open the outpost</h1>
        <p>Check your connection and WebGL 2 support, then try again.</p>
        <button onClick={() => location.reload()}>Reload scene</button>
      </section>
    ) : (
      this.props.children
    );
  }
}
export default function Experience() {
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("Opening the map");
  return (
    <Boundary>
      <View onReady={setReady} onStatus={setStatus} />
      <section role="status" aria-hidden={ready} className={ready ? "curtain ready" : "curtain"}>
        <DesertMark />
        <h1>Chittajit Nath | The Land of Sand</h1>
        <p>Preparing your journey...</p>
        <small>{status}</small>
      </section>
    </Boundary>
  );
}
