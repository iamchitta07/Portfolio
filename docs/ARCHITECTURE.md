# ARCHITECTURE

- app/ owns the App Router layout, static page and Tailwind styles.
- config/project.ts owns identity, asset URLs and section IDs.
- lib/world-metadata.ts exports the Zod schema, inferred type and fetch loader. Pass an absolute URL outside the browser. The foundation page never invokes the loader.
- scripts/validate-assets.ts reads public/models/ directly under Bun.
- docs/ holds project records and the Phase 6 screenshot.

Create feature modules as work begins. Use features/world for scene composition, player for movement, physics for Rapier bodies, camera for framing, interactions for sensors, portfolio for content presentation, effects for visual effects and audio for sound. Keep ordinary content in Server Components. Place browser-only imports behind a Client Component using dynamic loading with SSR disabled before initializing WebGL.

Keep feature-specific code local. Reserve components/ and hooks/ for shared UI and behavior, stores/ for shared Zustand state, data/ for portfolio content and types/ for shared contracts. Avoid per-frame updates in shared stores. Empty directories are not versioned.
