# Phase 8 runtime evidence

## Reproduction

From the repository root run `bun run test:physics`. The test imports the same Rapier 0.19.2 package as React Three Rapier. It loads the real proxy GLB and calls the same reconstruction and controller functions as the browser. Only the isolated test harness advances its own world manually.

Run `bun run dev` and append ?debug=1. Select Gameplay and click the scene after using the panel. Move with WASD or arrows, run with Shift and reset with R. Toggle solids and capsule separately. In production the inspector and reset shortcut are absent.

## Evidence from Edge

[Production spawn](gameplay.jpg) · [Production movement](productionWalk.jpg) · [Idle, walk and run recording](locomotion.webm) · [Walking through the plaza](plazaWalk.jpg) · [Run](running.jpg) · [House contact](building.jpg) · [Southern boundary](rocks.jpg) · [Rapier proxies](proxies.jpg) · [Capsule](capsule.jpg) · [Performance](performance.jpg) · [Slow sample](diagnostics.jpg)

Each destination run started at spawn. The Bun test steered toward metadata waypoints through the controller. Edge used keyboard events with feedback from the position display. The Workshop browser retry used fewer turns and a slightly more northerly approach. Screenshots with cyan markers and pink rings represent debug geometry. The marker itself may cover the character.

| Destination | Rapier travel (m) | End error (m) | Edge endpoint X,Z |
|---|---:|---:|---|
| [Gate](INTRODUCTION.jpg) | 5.79 | 0.04 | -5.97, 18.39 |
| [Workshop](PROJECTS.jpg) | 33.31 | 0.03 | 12.68, -0.75 |
| [Forge](TECHNICAL_SKILLS.jpg) | 47.23 | 0.07 | -22.93, -7.14 |
| [Rest](ABOUT_ME.jpg) | 18.26 | 0.04 | -11.43, 26.33 |
| [Post](CONTACT.jpg) | 27.65 | 0.07 | 20.96, 14.38 |

All endpoints fell within 1.5 m. The Forge corridor passed. The original [paving stall](plaza.jpg) led to preserving vertical corrections during travel. Two seam tests and the final five-route suite passed. Other browser routes were captured before that final change. The [Workshop close view](workshopClose.jpg) shows foreground clipping.

## Controller tests

- The 30-second stationary test stayed grounded with less than 1 mm drift. All five simulated routes stayed grounded through changing elevations. Injecting a below-bounds position restored spawn. A synthetic browser blur cleared held movement. R restored idle, spawn and 180° heading.
- One second of flat travel at simulated render schedules of 30, 60 and 144 Hz gave 3.9986 m walking and 6.4972 m running. Two-key diagonal distances were 4.0001 and 6.4992 m. Both schedules use 60 controller ticks per second. These are simulation tests, not browser frame-rate claims.
- Both speeds climbed 44° and stopped at 46°. Steps at 0.24 and 0.25 m passed while 0.26 m stopped the capsule. These are isolated rectangular test fixtures.
- House 10 redirected movement along the wall and stopped the player near stall 14. Crate i10, barrel i04 and palm i19 blocked direct approaches. Edge showed zero resolved speed and Idle against the house while the desired speed remained 4.
- Perimeter tests initialized local approach positions, then walked and ran outward for five seconds each. North XZ starts (0,-22), (8,-22), south (1,34), (-4,32), east (40,4), (38,9), west (-39,6), (-33,12). Contacts included Rock_i05 and mountains i06/i08, i22, i28/i29, i15/i16 and i17. No observed escape. Coverage is sampled. No invisible walls added. The southern browser capture shows why camera obstruction work is needed.

## Performance

Headless Edge 159 on Windows, Intel UHD Graphics via ANGLE D3D11, 1280 × 800, DPR 1, PCF 2048². One canvas. Collider count remained 176 across resets, view changes and route runs with two bodies. No React profiler trace was collected.

| Sample | Phase 7 | Phase 8 |
|---|---:|---:|
| Production mean FPS over about 5 s | 134.8 | 133.4 |
| Mean interval | 7.42 ms | 7.49 ms |
| p95 interval | 13.8 ms | 13.8 ms |
| Navigation to reveal | 1,409 ms | 1,525 ms |
| Spawn render calls | 681 | 681 |
| Rendered triangles | 293,849 | 293,849 |
| Geometries / textures / programs | 331 / 74 / 8 | 331 / 74 / 8 |

Production measured 668 intervals after movement. Development at spawn showed 134.3 FPS and 0.182 ms mean before-to-after physics callback time over 60 steps. A separate slow capture showed 7.1 FPS and 0.238 ms per step. These are elapsed samples including controller work. They do not isolate CPU or GPU usage. Earlier Phase 7 captures also showed large variation. No device-wide performance conclusion follows.

All four production requests returned 200. Resource Timing reported metadata 15,553 bytes in 3.3 ms, colliders 399,341 in 20.7 ms, world 11,491,030 in 314.3 ms and explorer 79,155 in 5.8 ms on localhost. Only the Three clock and Rapier initialization warnings were observed during the final production run.
