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

## Phase 8 gameplay

ExperienceCanvas mounts one PhysicsScene inside the browser Suspense boundary. React Three Rapier owns 60 Hz stepping, interpolation and gravity. No automatic visual colliders. Only tests call world.step directly.

- features/physics/proxies.ts builds Rapier descriptors from the invisible GLB. All 175 named nodes are independent in this export. Validate extras against metadata, transform hull and terrain vertices into the fixed body's identity frame once, and retain indexed triangles. Derive primitive center offsets and half extents from scaled local bounds. Apply parent rotation and translation once. Use the exported cylinder radius with Y axis. Reject sheared primitives and elliptical cylinders.
- One fixed body owns the static shapes. Group bits are player 1, terrain 2, buildings 4, boundaries 8, props 16 and vegetation 32. Player queries include those five solid groups only. Bit 64 is reserved for sensors. No collision meshes are drawn in ordinary play.
- Player.tsx creates and removes a character controller with the mounted world. Its kinematicPosition body origin is at the feet. Only the capsule receives the 0.9 m center offset. The interpolated body parent of the Player group supplies the temporary camera target. Future systems can read this transform without React position state.
- features/input/useKeyboard.ts handles simultaneous keys, ignores unrelated UI focus and clears on blur, visibility, suspension or disable. Zustand stores only inputEnabled and resetRequested. Gameplay and width presets use the fixed metadata basis. Close uses that same basis. Orbit and map presets disable controls.
- motion.ts projects camera forward, derives right and normalizes combined input. Before each physics step integrate airborne gravity and apply a small downward contact velocity when grounded. Compute corrected movement and set next kinematic translation once. Apply shortest-path yaw only to the visual model. PlayerModel.tsx uses one active mixer and a skeleton-safe clone.
- In development open ?debug=1. Solids and capsule toggle filtered Rapier debugRender lines. The inspector shows interpolated feet position, heading, grounded state, current and requested speed, locomotion, shape/body counts, timestep and mean elapsed step time. Reset uses R or the inspector button.

## Phase 9 camera

DesertWorld passes its cloned scene and a player group ref to GameplayCamera. The camera reads the interpolated rigid body parent after physics, preserving the fixed metadata direction. Player no longer writes camera transforms. The gameplay and width presets use the same follow and visibility code. Debug close-up and orbit modes remain independent.

features/camera/visibility.ts checks five parallel sightlines through the feet, torso, hat and shoulders. Static object bounds reject distant geometry before triangle tests. Movement over one centimeter refreshes the hit set. Fade only intersected exported objects, including all material primitives within each. Clear and dispose temporary material clones on restoration, mode changes and unmount. The inspector reports faded object names.

## Phase 10 interactions

After each Rapier step the player passes its foot position to features/interactions/proximity.ts. The nearest enabled metadata marker inside its exported radius becomes available. Zustand publishes only changes in the nearby and open section IDs. Inspection cameras suppress prompts. The keyboard handler and clickable prompt share an activation guard. Movement keys clear while the native dialog is open. The existing mixer plays Interact once before resuming Idle. Escape, the return button, reset and exiting range clear the open state. DestinationUI owns the accessible prompt and panel outside WebGL.

## Portfolio and exploration update

The static page parses public/info.txt via features/portfolio/content.ts at build time. Rebuild after changes. Set SITE_URL to the canonical deployment origin before building for public sharing. The gameplay store coordinates the guide, pause, audio, map and player. DesertWeather animates the visual clone. Scenery combines existing collision proxies with selected indexed world meshes and dynamic Rapier bodies. Run bun run test:scenery alongside the original proxy tests.

## Camera and controls

GameplayCamera smooths the player position separately and adds the current world-space pointer offset each frame. Drag distance no longer enters the player follow snap threshold. The music button and pause settings share the ambience volume. The tab animation restores the configured title on cleanup.

## GLSL environment effects

WorldEffects shares DesertWeather simulation time and sun intensity. Camera-facing flame planes replace the hearth and kiln flame meshes on the visual clone. A procedural basin surface sits at the original water height with ripple origins aligned to the eight particle jets. The five depth-independent diamond beacons use interaction coordinates. No Blender edits.

## Phase 13

WorldEffects now only renders beacons. DesertWeather animates original flame meshes, fountain points and rings. The player publishes XZ to a separate locator store. PlayerDot subscribes directly to update SVG transforms without rerendering the atlas on movement. Gameplay state distinguishes map browsing from nearby interactions.

## Phase 14 — Visual environment refinement

DesertWeather derives haze, light colors, dust opacity and lamp intensity from the existing 180-second cycle. The directional shadow camera covers a wider area. No changes to the GLBs.

## Phase 15 — Sound design

The audio module reuses two cue elements and one ambience loop. DestinationUI synchronizes dialog state and visibility with the mixer and stores volume preferences under outpost-audio-v1.

## Phase 16 — Mobile and responsive gameplay

TouchControls uses pointer capture and provides stick direction and strength to the fixed physics step. The camera tracks its own canvas pointers for pan and pinch. The touch HUD relocates map and contextual actions to leave the movement area clear.

## Phase 17 — Performance optimization

ExperienceCanvas preloads the world, explorer and collision assets concurrently and uses demand rendering while paused. Shadow culling sweeps static bounding spheres along the light direction to the world floor before testing against camera planes. Dynamic props stay eligible for shadows. Visibility filters boxes against the ray bundle and updates translated prop bounds only when necessary.

## Phase 18 — Accessibility and SEO

The /portfolio route renders the shared Article component at build time without the 3D runtime. lib/site.ts provides metadata for both routes and the shared origin for robots and sitemap. Run bun tests/seo.ts with and without SITE_URL.

## Phase 19 — Testing and bug fixing

Experience holds monotonic loading progress. ExperienceCanvas reserves the last 5% for the first scene frame. The HUD mounts after the 100% display. WebGL creation failures and context loss route to Boundary with reload and standard portfolio links.
