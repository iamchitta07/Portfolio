# Phase 9 camera verification

Edge desktop at 1280 × 800. The development inspector shows the current faded object count and names. Browser routes used keyboard events from spawn. Production ignored the debug query. The existing Three clock and Rapier initialization warnings remained.

- [House crossing](verified-house.jpg) shows DesertHouse_13 fading while neighboring buildings remain visible.
- [Workshop](verified-PROJECTS.jpg) shows the explorer behind PalmTree_i15.
- [Forge](verified-TECHNICAL_SKILLS.jpg), [Rest](verified-ABOUT_ME.jpg), [Post](verified-CONTACT.jpg) and [Gate](verified-INTRODUCTION.jpg) show the other four endpoints.
- [Southern boundary](verified-SOUTH.jpg) shows Mountain_i22 and Mountain_i23 fading together at the collision boundary.
- [Reset](verified-reset.jpg) shows zero active fades and 176 physics shapes. [Production](verified-production.jpg) shows the normal view.

Run `bun run test:camera` to compare 30, 60 and 144 Hz convergence, check large position jumps, shared-material isolation and restoration, and sample the real exported geometry along metadata paths. The test omits textures in memory. All eight metadata candidates were detected. This is sampled desktop coverage. Mobile hardware and exhaustive visibility across the whole world remain untested.
