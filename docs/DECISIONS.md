# Phase 6 decisions

Retain the existing Create Next App repository, history, App Router, Turbopack and Tailwind loader. Reuse identical approved files. Keep model files byte-stable across Windows checkouts. Use system fonts so builds need no Google Fonts fetch.

Bun registry checks confirmed Next 16.5.3 stable. React and DOM 19.3.1 satisfy Next and Fiber (19 through <19.4). Drei requires Fiber ^9 and Rapier ^9.0.4. Both accept React 19 and Three >=0.159. Fiber accepts Three >=0.156. These checks establish declared compatibility. Runtime integration starts after approval.

Use exported glTF transforms directly. Validate metadata before consumption. Defer all WebGL imports, gameplay and optional libraries.

## Phase 7

- No camera or punctual lights in the world GLB. Use the metadata camera at [20.5, 35.3583374, 40] looking at spawn (45° azimuth and descent). The 24-unit view crowds the gate and 36 reduces explorer legibility. Use 30 on landscape and clamp 30 × aspect to 15–30 in portrait. Three zoom equals CSS width divided by world width.
- Use antialiasing, sRGB output, Neutral tone mapping and DPR 1–1.5 to bound pixel work. Continuous rendering supports Idle.
- Directional sun #fff0d8 at [-24,42,21], intensity 2.45. Hemisphere sky #e3f2ff and ground #f0d5b8 at 1.95 preserve cool scarf and shaded adobe detail. The Blender energy value was not copied. PCF 2048² covers ±40 on each light plane axis with near/far 0.5/115. Ground, houses and stalls receive shadows. Ground and small vegetation are excluded from casting.
- Keep the existing browser title from config/project.ts and use the requested experience name in the loading screen. Avoid new packages or gameplay state for a static preview.

## Phase 8

- React Three Rapier 2.2.0 loads Rapier compat 0.19.2. Resolve the same dependency from the wrapper in tests. The root 0.21.0 copy belongs to Three types. No package installation or lockfile change.
- Keep feet at the exported spawn [-4.5,0.003,15], initial yaw π. Capsule radius 0.4, half-cylinder 0.5 and total height 1.8. A 0.005 m controller gap, 0.15 m snap, 0.5 m/s grounded contact velocity, -9.81 m/s² gravity, 45° climb/slide angles and sliding maintain contact. The initial raw 0.25 autostep climbed a 0.26 ledge. Use 0.21 m internally with minimum width 0.2 m to compensate for the rounded capsule. This achieved the 0.25 target in the tested fixtures. No jumping.
- Ignore tiny sideways corrections against corners. Preserve vertical corrections during travel across terrain seams. The development reset and automatic recovery clear keys, yaw, motion, animation state and vertical speed. Recovery triggers below minimum world Y minus capsule height, about -10.936 m. A second fall before landing raises an error.
- Smooth visual yaw with exponential response 16/s. Enter locomotion above 0.24 m/s and leave below 0.12 m/s. Fade actions over 0.18 s. Scale Walk by speed/2.5 and Run by speed/4.35 within 0.65–1.6. At full speed these are 1.6× and 1.49×. Measured GLTF clip durations are 2.433 s Idle, 1.033 s Walk and 0.700 s Run. Sampling FootL showed only about 0.47 m and 0.78 m of fore-aft excursion. Exact contact matching would require excessive acceleration of the loops. Keep 4 and 6.5 m/s travel speeds and flag residual foot slip.
- Temporary follow adds the exported camera offset to the interpolated body every frame. No smoothing, fading, camera constraints or interaction sensors.

## Phase 9

Keep the Phase 7 horizontal framing and 45° angles. Apply exponential position damping at 10/s to the exported offset, snapping gaps over four meters to handle distant resets. Orthographic rays remain parallel even when the explorer leads the camera. Use the complete visual scene except ground and markers so the mountains are covered too. Fade toward 10.5% opacity over about 112 ms, retain for 100 ms after clearing and restore over about 224 ms. Only temporary material copies use transparency and disabled depth writes. Restore exact material references. Preserve physics and shadows.

## Phase 10

Use distance to the marker from the physical foot origin. This avoids expanding the 1.5 m trigger by the capsule radius and adds no blocking colliders. Keep the existing 176 shapes. Use descriptive location previews drawn from project context until actual portfolio content is supplied in Phase 12. No placeholder contact or project data.

## Portfolio and exploration update

The first sentence of the supplied introduction provides the welcome text. About Me uses the remainder and Skills uses the project technologies. Use the supplied ambience as the looping music bed and keep effects separate. First visit is browser-local. Auto cycles over 180 seconds. Pushable objects stay upright and reset on reload.

## Interface refinement

The supplied Introduction and About Me are separate sections in public/info.txt. Skills now uses 16 local SVGs. Alegreya Sans is self-hosted via Fontsource. React Icons supplies link, close, sound and select icons. The title animation and badge entrances honor reduced motion.

## Contact and landmark refinements

Contact Me advertises availability for SWE, SDE and interactive design work. The Google Drive document link reads Resume and the pause action reads Continue. Keep hover lift confined to skill logos. The hamburger opens the existing pause dialog during exploration. Glowing diamond markers remain visible through scenery to aid navigation.

## Phase 13

The original flame meshes and basin with jets and ripple rings supersede the GLSL fire and pool. Keep diamond beacons. Quick browsing opens any portfolio section without teleporting. Count each nearby interaction once per page load. Reset returns to spawn without erasing progress.

## Phase 14 — Visual environment refinement

Preserve the restored hearth and fountain. Three decorative lamps illuminate the gate, workshop and contact area after dusk. Existing glowing landmarks stay visible.

## Phase 15 — Sound design

Use only the supplied ambience, open and close MP3s. Lower ambience to 48% of its selected level over 320 ms while the map or pause dialog is open. Remember both volume controls in this browser.

## Phase 16 — Mobile and responsive gameplay

Show touch controls for coarse pointers or widths up to 760 CSS pixels. Sprint toggles and resets when controls unmount. Keep View contextual and allow resetting from pause. Short landscape screens use a compact map button.

## Phase 17 — Performance optimization

Preserve image resolution, antialiasing, model geometry, shadow resolution, animation and lighting. Reduce unnecessary work by testing projected shadows conservatively and rendering paused frames on demand.

## Phase 18 — Accessibility and SEO

The public domain is undecided. Omit canonical links, sitemap entries and absolute social image URLs until SITE_URL is supplied at build time. Offer /portfolio as a permanent alternative to the interactive root.

## Phase 19 — Testing and bug fixing

The short title The Land of Sand🐫 applies to the loading screen. Keep existing browser branding. A thin parchment edge with rounded corners and dashed stitching surrounds the game without consuming pointer input.
