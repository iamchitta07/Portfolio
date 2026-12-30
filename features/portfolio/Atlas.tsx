import { GiCrossMark } from "react-icons/gi";
import { useRef, useState, useLayoutEffect } from "react";
import { Article } from "./Article";
export { Socials } from "./Article";
import { labels, type Portfolio } from "./content";
import type { SectionId } from "@/config/project";
import type { WorldMetadata } from "@/lib/world-metadata";
import { locator, useGameplay, browseMap, closeDestination } from "@/stores/gameplay";

function Chart({ meta, selected }: { meta: WorldMetadata; selected?: SectionId }) {
  const visited = useGameplay((s) => s.visited);
  const mini = !selected;
  return (
    <svg
      className="chart"
      aria-hidden="true"
      viewBox={mini ? "-50 -39 100 86" : "-37 -27 74 69"}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="grid" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M6 0H0V6" fill="none" stroke="#986234" strokeWidth=".08" />
        </pattern>
      </defs>
      <rect x="-40" y="-30" width="80" height="75" fill="url(#grid)" />
      {meta.colliders.map((c) => {
        const [x, , z] = c.translation,
          [w, , h] = c.dimensions;
        if (c.collision_group === "VEGETATION")
          return (
            <path
              key={c.name}
              transform={`translate(${x} ${z})`}
              d="M0 0Q-2 -2 -2 1Q-1 0 0 0Q-1 -2 1 -2L0 0Q2 -2 2 1L0 0L-.4 2"
              stroke="#567755"
              fill="#567755"
              strokeWidth=".3"
            />
          );
        if (c.collision_group === "BOUNDARY")
          return (
            <path
              key={c.name}
              transform={`translate(${x} ${z}) scale(${w / 2} ${h / 2})`}
              d="M-1 .6L-.5 -.5L0 0L.4 -1L1 .6Z"
              fill="#b871405e"
              stroke="#915525"
              strokeWidth=".034"
            />
          );
        if (c.collision_group === "BUILDINGS" || c.source_object.startsWith("Market"))
          return (
            <rect
              key={c.name}
              x={x - w / 2}
              y={z - h / 2}
              width={w}
              height={h}
              rx=".5"
              fill="#c6874b88"
              stroke="#9a603a"
              strokeWidth=".18"
            />
          );
        if (c.source_object.startsWith("Fountain"))
          return (
            <circle
              key={c.name}
              cx={x}
              cy={z}
              r="2.3"
              fill="#508b81"
              stroke="#285b52"
              strokeWidth=".25"
            />
          );
      })}
      {!mini &&
        meta.interactions.map(({ section_id: id }) => (
          <polyline
            key={id}
            points={meta.navigation.pathsGLTF[id].map(([x, , z]) => x + "," + z).join(" ")}
            fill="none"
            stroke={selected === id ? "#963b1f" : "#805530"}
            strokeWidth={selected === id ? ".5" : ".25"}
            strokeDasharray=".7 .65"
          />
        ))}
      {mini &&
        meta.interactions.map(
          ({
            section_id: id,
            position: {
              gltf: [x, , z],
            },
          }) => (
            <path
              key={id}
              transform={`translate(${x} ${z})`}
              d="M0 -4L4 0L0 4L-4 0Z"
              stroke="#542f19"
              strokeWidth=".9"
              fill={visited.includes(id) ? "#197469" : "#fff0a2"}
            />
          ),
        )}
      <PlayerDot mini={mini} />
    </svg>
  );
}

export function Atlas({
  meta,
  section,
  data,
}: {
  meta: WorldMetadata;
  section: SectionId;
  data: Portfolio;
}) {
  const visited = useGameplay((s) => s.visited);
  const [selected, select] = useState(section);
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="atlas"
      aria-label="Portfolio map"
      onKeyDown={(e) => {
        if (e.code === "KeyM" && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
          e.stopPropagation();
          closeDestination();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        closeDestination();
      }}
    >
      <button className="seal" aria-label="Close map" onClick={closeDestination}>
        <GiCrossMark aria-hidden />
      </button>
      <div className="map-sheet">
        <Chart meta={meta} selected={selected} />
        <span className="map-key">
          ● You　 ✓ Explored {visited.length}/{meta.interactions.length}
        </span>
        <span className="north" aria-hidden="true">
          N<br />▲
        </span>
        {meta.interactions.map(
          ({
            section_id: id,
            position: {
              gltf: [x, , z],
            },
          }) => (
            <button
              key={id}
              style={{ left: ((x + 37) / 74) * 100 + "%", top: ((z + 27) / 69) * 100 + "%" }}
              className="pin"
              aria-controls="map-article"
              aria-label={labels[id] + (visited.includes(id) ? ", explored" : "")}
              aria-pressed={id === selected}
              onClick={() => select(id)}
            >
              {visited.includes(id) ? "✓ " : ""}
              {labels[id]}
            </button>
          ),
        )}
      </div>
      <section
        className="folio"
        id="map-article"
        aria-labelledby="article-heading"
        key={selected}
        tabIndex={0}
      >
        <small>CHITTAJIT NATH X THE LAND OF SAND 🐫</small>
        <h2 id="article-heading" aria-live="polite">
          {labels[selected]}
        </h2>
        <Article id={selected} data={data} />
      </section>
    </dialog>
  );
}

function PlayerDot({ mini }: { mini: boolean }) {
  const dot = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const move = (p: ReturnType<typeof locator.getState>) => {
      if (p) dot.current?.setAttribute("transform", `translate(${p.x} ${p.z})`);
    };
    move(locator.getState());
    return locator.subscribe(move);
  }, []);
  return (
    <g ref={dot}>
      <circle
        r={mini ? 3.4 : 1.18}
        fill="#ab3219"
        stroke="#fff9dc"
        strokeWidth={mini ? 1.2 : 0.42}
      />
    </g>
  );
}

export function Minimap({ meta }: { meta: WorldMetadata }) {
  const visited = useGameplay((s) => s.visited);
  return (
    <button
      className="minimap"
      aria-label={`Open map, ${visited.length} of ${meta.interactions.length} explored`}
      aria-keyshortcuts="M"
      title="Open map (M)"
      onClick={(e) => {
        e.currentTarget.blur();
        browseMap();
      }}
    >
      <span className="mini-chart">
        <Chart meta={meta} />
        <b>N</b>
      </span>
      <span className="mini-count">
        <kbd>M</kbd>
        {visited.length}/{meta.interactions.length} explored
      </span>
    </button>
  );
}
