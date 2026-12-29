# ARCHITECTURE

- app/ owns the App Router layout, static page and Tailwind styles.
- config/project.ts owns identity, asset URLs and section IDs.
- lib/world-metadata.ts exports the Zod schema, inferred type and fetch loader. Pass an absolute URL outside the browser. The browser requests metadata once per module lifetime.
- scripts/validate-assets.ts reads public/models/ directly under Bun.
- docs/ holds project records and the Phase 6 screenshot.

Create feature modules as work begins. Use features/world for scene composition, player for movement, physics for Rapier bodies, camera for framing, interactions for sensors, portfolio for content presentation, effects for visual effects and audio for sound. Keep ordinary content in Server Components. Place browser-only imports behind a Client Component using dynamic loading with SSR disabled before initializing WebGL.

Keep feature-specific code local. Reserve components/ and hooks/ for shared UI and behavior, stores/ for shared Zustand state, data/ for portfolio content and types/ for shared contracts. Avoid per-frame updates in shared stores. Empty directories are not versioned.

## Phase 7 browser rendering

The Server Component page mounts features/world/Experience. This client boundary owns the accessible loading overlay, error boundary and reload action. Next dynamic loading disables SSR for ExperienceCanvas. Once Zod validates metadata, a single orthographic Canvas mounts. Drei tracks loaded resources as a changing item count. Suspense waits for both GLBs, then FirstFrame schedules the reveal on the next animation frame. This signal indicates render submission, not measured GPU completion.

DesertWorld clones the static scene graph, retaining shared geometry, materials, textures and names. ExplorerPreview uses SkeletonUtils.clone, a single active mixer and action cleanup. Only Idle plays. Neither component disposes cached assets. Context loss, renderer initialization failures, metadata errors and model errors surface through the boundary.

GameplayCamera updates horizontal framing on resize. The development-only WorldDebug helpers read exported positions and bounds. OrbitControls mounts only for Orbit. Selecting Gameplay reapplies the metadata transform. Statistics update a DOM ref around once per second. The normal render path has no physics, sensors, debug geometry or collider download.
