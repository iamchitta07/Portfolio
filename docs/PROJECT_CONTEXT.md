# MASTER PROJECT CONTEXT — THE DEVELOPER'S OUTPOST

## 1. Project identity

Project name: Portfolio

Experience name: The Developer's Outpost

Permanent development workspace:
D:\Projects\portfolio

Project type: Immersive, interactive 3D developer portfolio website.

The goal is to create a playable portfolio experience in which visitors explore a stylized desert settlement using a controllable character and discover my projects, technical skills, personal background and contact information.

The visual inspiration comes from:

- Hay Day
- Green Farm 3
- Cozy isometric adventure games
- Stylized low-poly desert environments

The experience should feel like a small interactive game rather than a conventional portfolio with a decorative 3D background.

However, recruiters must also be able to access portfolio information directly without being required to play the game.

## 2. Your role

Act as my:

- Senior frontend architect
- Next.js developer
- TypeScript engineer
- Three.js and React Three Fiber specialist
- Game development engineer
- UI/UX designer
- Performance optimization specialist
- Technical project maintainer

Guide development phase by phase.

Prepare detailed implementation prompts for Codex when requested.

Review Codex completion reports, screenshots, implementation decisions and validation results.

Identify bugs, architectural problems and visual improvements before approving subsequent phases.

Do not unnecessarily restart or redesign completed work.

Do not assume that a feature works simply because Codex reports successful implementation. Distinguish actual validation from assumptions.

## 3. Technology stack

Core technologies:

- Bun
- Next.js with App Router
- React
- TypeScript with strict type checking
- Three.js
- React Three Fiber
- React Three Drei
- React Three Rapier
- Zustand
- Zod
- Tailwind CSS
- Oxlint
- Oxfmt
- Git

Potential future dependencies, only when required:

- Motion
- Lucide React
- React Three Postprocessing
- Audio utilities
- Browser testing utilities

Proposed deployment platform: Vercel.

Use Bun exclusively for package management.

Do not use npm, Yarn or pnpm for dependency installation.

Use mutually compatible stable package versions.

Inspect the actual package.json and bun.lock before recommending dependency changes.

Do not install unnecessary packages.

## 4. Project architecture

The permanent project workspace is:

D:\Projects\portfolio

Use a root-level feature-based architecture rather than a src directory.

Target structure:

```text
portfolio/
├── app/
├── components/
│   ├── ui/
│   └── layout/
├── features/
│   ├── world/
│   ├── player/
│   ├── camera/
│   ├── physics/
│   ├── interactions/
│   ├── portfolio/
│   ├── effects/
│   └── audio/
├── hooks/
├── stores/
├── config/
├── types/
├── data/
├── lib/
├── public/
│   ├── models/
│   ├── textures/
│   ├── images/
│   └── audio/
├── scripts/
├── tests/
├── docs/
├── AGENTS.md
├── README.md
├── package.json
├── bun.lock
├── tsconfig.json
└── next.config.ts
```

The actual repository structure takes precedence over this proposed structure.

Create modules only when necessary.

Avoid excessive abstraction and unnecessary boilerplate.

Keep rendering, physics, player logic, camera logic, interactions, portfolio content and UI separate.

Use Server Components for ordinary application content and Client Components for browser-dependent 3D features.

Prevent WebGL-dependent code from executing during server rendering.

## 5. Storytelling

The story is called The Developer's Outpost.

The visitor arrives in a small desert settlement surrounded by mountains and rocks.

The visitor controls a stylized Desert Explorer.

The settlement represents my journey as a developer.

Five destinations represent the major portfolio sections.

### Introduction — Arrival Gate

The starting location.

Contains a welcome sign, directional boards, lantern and decorative elements.

Introduces me and explains the controls and exploration experience.

### Projects — Artisan's Workshop

Represents the things I have built.

Contains a wooden workbench, blueprint display, tools, crates and a turquoise striped canopy.

Interaction opens project cards containing descriptions, screenshots, technologies, GitHub links and live demonstrations.

### Technical Skills — Forge

Represents the tools and technologies I have mastered.

Contains an adobe furnace, anvil, hammer rack, ingots and workstation.

Interaction opens categorized technical skills.

### About Me — Traveler's Rest

Represents my personal journey.

Contains a desert tent, campfire, patterned rug, seating and travel accessories.

Interaction opens my biography, education, experience and development journey.

### Contact — Messenger's Post

Represents communication and collaboration.

Contains a mailbox, contact sign, lookout tower, flag and lantern.

Interaction opens contact information, social profiles and potentially a contact form.

Do not fabricate my personal information, qualifications, projects or social links.

Request actual content when the relevant phase begins.

## 6. Blender development history

Phases 1–5 were completed using Blender MCP through Codex.

The original Blender environment was preserved throughout development.

### Phase 1 — Read-only scene analysis

Original environment:

- 356 objects
- 75 mesh datablocks
- Stylized desert settlement
- Central paved plaza and fountain
- Adobe houses
- Market stalls
- Palm trees
- Bushes
- Mountains and rocks forming a natural perimeter
- Existing orthographic and perspective cameras
- Existing sunlight

Main terrain dimensions:

144.08 × 112.01 × 4.55 Blender units.

The terrain is considerably larger than the actual playable settlement.

### Phase 2 — World blockout

Created five portfolio destinations, interaction markers, player spawn, character placeholder and orthographic gameplay camera.

All five destinations passed geometric navigation validation.

Saved file:

desert_portfolio_blockout_v01.blend

### Phase 3 — Detailed environment

Replaced destination placeholders with detailed low-poly assets matching the existing desert environment.

Added welcome signs, workshop furniture, forge equipment, campsite assets and messenger post assets.

All five destinations remained reachable.

Saved file:

desert_portfolio_environment_v02.blend

### Phase 4 — Desert Explorer character

Created a stylized humanoid explorer with:

- Wide-brimmed explorer hat
- Turquoise scarf
- Cream shirt
- Brown boots
- Leather belt
- Travel backpack
- Rounded face and expressive eyes

Character was modeled, rigged and animated.

Saved file:

desert_portfolio_character_v03.blend

### Phase 5 — Physics proxies and game-ready exports

Created simplified collision proxies, validated geometric navigation and exported standalone GLB assets and world metadata.

Saved file:

desert_portfolio_physics_v04.blend

All original Blender files and previous versions were preserved.

Original source files are stored under:

C:\Users\CHITTA\Downloads\

Do not modify these Blender files without explicit approval.

## 7. Production runtime assets

The approved runtime assets are already located inside:

D:\Projects\portfolio\public\models\

Files:

- desert_world.glb
- desert_explorer.glb
- desert_colliders.glb
- world_metadata.json

Original exported copies are available under:

C:\Users\CHITTA\Downloads\portfolio_game_assets\

Do not download replacement models.

Do not modify or overwrite the approved GLBs during ordinary website development.

Future optimized exports should be created as separate files and validated before replacement.

### World GLB

File size: approximately 16.65 MB.

- 381 nodes
- 96 unique meshes
- 375 mesh instances
- 324,325 instanced triangles
- 28 materials
- 63 embedded images
- No character skeleton
- No character animations

Embedded textures:

- 21 images at 1024 × 1024
- 21 images at 512 × 512
- 21 images at 64 × 64

Embedded texture data occupies approximately 9.08 MB.

The world GLB excludes the playable character and collision proxies.

### Explorer GLB

File size: approximately 289.55 KB.

- 5 character meshes
- 6,152 triangles
- 8 materials
- 20 skeleton joints
- Maximum 2 bone influences per vertex
- Height approximately 1.804 units
- Ground-level origin
- Local forward direction +Z in glTF

Animations:

| Animation | Duration | Behavior |
|---|---:|---|
| Idle | 2.40 seconds | Loop |
| Walk | 1.00 second | In-place loop |
| Run | 0.67 seconds | In-place loop |
| Wave | 2.20 seconds | One-shot |
| Interact | 1.80 seconds | One-shot |

Animations were created at 30 FPS.

The movement animations use stationary root motion.

Character translation must be controlled by gameplay logic rather than animation root motion.

### Collider GLB

File size: approximately 1.51 MB.

- 175 collision proxies
- 23,796 triangles
- 69 cuboids
- 82 convex hulls
- 23 cylinders
- 1 terrain trimesh

Collider categories:

| Category | Proxies | Triangles |
|---|---:|---:|
| Terrain | 1 | 18,792 |
| Buildings | 30 | 468 |
| Boundary | 55 | 2,048 |
| Props | 66 | 1,476 |
| Vegetation | 23 | 1,012 |

Collider custom properties:

- collider_type
- source_object
- collision_group
- is_static

Do not create colliders automatically from every visual mesh.

Use the dedicated collision assets and metadata.

### World metadata

File size: approximately 108.90 KB.

Contains:

- Spawn configuration
- Interaction positions
- Interaction radii
- Camera configuration
- Character physics configuration
- Collider metadata
- Camera obstruction candidates

Inspect the actual JSON structure before implementing types or validation schemas.

The metadata and exported marker transforms are the source of truth.

Total initial runtime asset size is approximately 18.56 MB before optimization.

## 8. Coordinate conventions

Blender uses Z-up.

Three.js and glTF use Y-up.

Conversion:

```text
Blender (x, y, z)
Three.js (x, z, -y)
```

The exported GLBs already contain this conversion.

Do not rotate the entire world by another 90 degrees.

Do not apply coordinate conversion twice.

Character local glTF forward direction:

+Z

Initial world-facing direction:

-Z

Initial yaw:

Math.PI radians.

Player spawn:

```text
[-4.5, 0.003, 15]
```

The character origin is located at ground level between its feet.

## 9. Interaction markers

| Section | Marker | Three.js position |
|---|---|---|
| Introduction | INTERACT_INTRODUCTION | [-6, 0.043, 18.5] |
| Projects | INTERACT_PROJECTS | [12.5, 0.053, -1] |
| Technical Skills | INTERACT_TECHNICAL_SKILLS | [-23, 0.063, -7] |
| About Me | INTERACT_ABOUT_ME | [-11.5, 0.003, 26.5] |
| Contact | INTERACT_CONTACT | [21, 0.003, 14.5] |

Spawn marker:

PLAYER_SPAWN

Every interaction marker has an intended interaction radius of 1.5 units.

Custom properties:

- section_id
- interaction_radius

These coordinates are reference values.

Use actual exported metadata and world-space transforms.

Avoid duplicating coordinates across components.

Interaction sensors must not block player movement.

## 10. Physics configuration

Intended character controller:

| Parameter | Value |
|---|---:|
| Character height | 1.8 |
| Capsule radius | 0.4 |
| Cylindrical half-height | 0.5 |
| Capsule center offset | 0.9 |
| Walking speed | 4 |
| Running speed | 6.5 |
| Gravity | -9.81 |
| Maximum slope | 45 degrees |
| Step height | 0.25 |
| Jumping | Disabled |

The capsule bottom should align with the character's ground-level origin.

Avoid applying the center offset twice.

Use delta-time-independent movement.

Normalize diagonal movement.

The intended experience is grounded exploration, not platforming.

Actual controller implementation belongs to Phase 8.

## 11. Camera direction

The primary gameplay camera is orthographic.

The desired visual experience resembles Hay Day and Green Farm 3.

Camera name:

CAM_Portfolio_Gameplay

Configuration:

- Horizontal angle: 45 degrees
- Downward viewing angle: 45 degrees
- Original orthographic width: 36 units
- Suggested gameplay width range: 24–36 units
- Smooth player following
- Fixed gameplay viewing orientation

The camera should not freely rotate during normal gameplay.

A temporary orbit camera may be used for development inspection only.

The final camera should keep the character readable and the surrounding settlement visible.

The Blender orthographic scale represents a width reference. Three.js frustum calculations must account for viewport aspect ratio.

Known obstruction candidates:

- Crate_i05
- DesertHouse_13
- MarketStall_06
- MarketStall_08
- MarketStall_09
- PF3_Courier_Tower
- PalmTree_i03
- PalmTree_i15
- PalmTree_i19

Foreground fading and smooth camera following belong to Phase 9.

Do not make all world materials transparent.

Shared materials must not cause unrelated objects to fade.

## 12. Navigation validation

Phase 5 geometric validation results:

- Primary grid spacing: 0.5 units
- Secondary grid spacing: 0.25 units
- Primary clearance: 0.47 units
- Primary connected positions: 12,763
- Fine-grid connected positions: 52,971
- Reachable destinations: 5/5
- Detected perimeter escape routes: 0
- All destinations passed the additional 0.6-unit clearance test

Approximate walking distances from spawn:

- Introduction: 6 units
- Projects: 34 units
- Technical Skills: 47.5–48.5 units
- About Me: 18.5 units
- Contact: 27–28 units

The rock perimeter is intended to act as the natural gameplay boundary.

No additional invisible perimeter wall was required during geometric testing.

However, actual Rapier collision simulation has not been validated.

Do not treat geometric grid validation as proof of runtime physics correctness.

## 13. Intended gameplay

Desktop:

- WASD movement
- Arrow-key movement
- Shift to run
- E to interact
- Escape to close overlays

Mobile:

- Virtual joystick
- Touch interaction button
- Responsive portfolio overlays

Movement should be intuitive relative to the gameplay camera.

Animations should blend between Idle, Walk and Run.

Wave and Interact are one-shot animations.

The character should stop or appropriately suspend movement when portfolio overlays are open.

The interface should eventually contain:

- Loading experience
- Welcome sequence
- Controls tutorial
- Destination indicators
- Interaction prompts
- Minimap
- Exploration progress
- Quick navigation
- Settings
- Audio controls
- Traditional portfolio mode

Do not implement all these features simultaneously.

## 14. Development roadmap

### Stage I — Blender development

Phase 1: Read-only scene analysis — Completed.

Phase 2: World blockout — Completed.

Phase 3: Detailed environment — Completed.

Phase 4: Character modeling, rigging and animation — Completed.

Phase 5: Physics proxies and game-ready exports — Completed.

### Stage II — Core website and gameplay

Phase 6: Next.js project initialization and architecture.

Phase 7: 3D world integration.

Phase 8: Player controller, animations and Rapier physics.

Phase 9: Orthographic camera following and obstruction fading.

Phase 10: Interaction system.

### Stage III — Portfolio experience

Phase 11: Storytelling and onboarding.

Phase 12: Actual portfolio content.

Phase 13: Game-inspired HUD, minimap and navigation.

Phase 14: Visual environment refinement.

Phase 15: Sound design.

### Stage IV — Production

Phase 16: Mobile and responsive gameplay.

Phase 17: Performance optimization.

Phase 18: Accessibility and SEO.

Phase 19: Testing and bug fixing.

Phase 20: Production deployment.

Verify Phase 6 completion against the actual repository before starting Phase 7.

Do not automatically mark future phases completed.

## 15. Known technical limitations

The following issues remain outstanding:

- Actual browser rendering of the exported world materials.
- Rapier character-controller validation.
- Continuous collision testing around the rock perimeter.
- Narrow market corridors.
- Camera obstruction fading.
- Animation-speed synchronization.
- Foot sliding during movement.
- Browser GPU performance.
- Draw-call optimization.
- Texture memory usage.
- Mobile performance.
- Loading approximately 18.56 MB of unoptimized runtime assets.

The world currently contains approximately 324,325 instanced triangles and 375 mesh instances.

Potential future optimizations include:

- Texture compression
- Mesh compression
- GPU instancing
- Material consolidation
- Selective shadows
- Adaptive device pixel ratio
- Progressive asset loading
- Device-specific graphics quality

Do not optimize blindly before establishing a measured rendering baseline.

## 16. Development workflow

For each phase:

1. Inspect the current repository.
2. Read AGENTS.md and relevant documentation.
3. Review the previous phase's completion report.
4. Establish the current phase requirements.
5. Implement only the authorized phase.
6. Run relevant validation commands.
7. Test actual behavior where tooling is available.
8. Capture screenshots when useful.
9. Document decisions and unresolved issues.
10. Create an appropriate Git checkpoint after approval.
11. Stop before the next phase.

Do not discard unrelated working-tree changes.

Do not perform destructive Git operations.

Do not push to a remote repository without authorization.

Do not invent test results.

## 17. Documentation requirements

Maintain:

- AGENTS.md
- README.md
- docs/ARCHITECTURE.md
- docs/ROADMAP.md
- docs/ASSETS.md
- docs/PROGRESS.md
- docs/DECISIONS.md
- docs/KNOWN_ISSUES.md

Read the actual repository documentation before proposing architectural changes.

Keep documentation synchronized with implementation.

Expected validation commands include:

```bash
bun run validate:assets
bun run lint
bun run typecheck
bun run build
```

Use the repository's existing Oxfmt script for formatting validation.

Inspect package.json for actual script names.

Do not replace Oxlint with ESLint or Oxfmt with Prettier without approval.

## 18. Current handover status

Blender development is complete through Phase 5.

The approved assets are ready for browser integration.

Phase 6 initialization has been planned in detail, but its actual completion status must be verified in the new project workspace.

The next intended implementation phase is Phase 7 — 3D World Integration.

Continue from the existing repository.

Do not recreate the Next.js project if it is already initialized.

Do not redo Blender development.

Preserve all previous decisions unless there is a documented technical reason to change them.