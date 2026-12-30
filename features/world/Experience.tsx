"use client";
import type { Portfolio } from "@/features/portfolio/content";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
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
        <h2>Couldn’t open the outpost</h2>
        <a href="/portfolio">Read the portfolio without 3D</a>
        <p>Check your connection and WebGL 2 support, then try again.</p>
        <button onClick={() => location.reload()}>Reload scene</button>
      </section>
    ) : (
      this.props.children
    );
  }
}
export default function Experience({ content }: { content: Portfolio }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (progress !== 100) return;
    const timer = setTimeout(() => setReady(true), 400);
    return () => clearTimeout(timer);
  }, [progress]);
  return (
    <Boundary>
      <View content={content} onProgress={setProgress} ready={ready} />
      <div className="paper-edge" aria-hidden="true" />
      <section role="status" aria-hidden={ready} className={ready ? "curtain ready" : "curtain"}>
        <DesertMark />
        <h2>The Land of Sand🐫</h2>
        <div className="journey-meter">
          <progress aria-label="Loading the desert" max={100} value={progress} />
          <strong>{progress}%</strong>
        </div>
        <a href="/portfolio">Read the portfolio without 3D</a>
      </section>
    </Boundary>
  );
}
