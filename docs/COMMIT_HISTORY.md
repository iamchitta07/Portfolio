# Project commit history

The first six commits are the original history. The following 50 group the working tree through Phase 19 by feature, using the final file versions available at commit time. The final entry identifies this index by subject because its own hash depends on its contents.

## 1. 445edf8 Initial commit from Create Next App

- Added `.gitignore`
- Added `AGENTS.md`
- Added `README.md`
- Added `app/favicon.ico`
- Added `app/globals.css`
- Added `app/layout.tsx`
- Added `app/page.tsx`
- Added `bun.lock`
- Added `next.config.ts`
- Added `package.json`
- Added `public/file.svg`
- Added `public/globe.svg`
- Added `public/next.svg`
- Added `public/vercel.svg`
- Added `public/window.svg`
- Added `tsconfig.json`

## 2. 63f2873 Initial Commit

- Deleted `app/favicon.ico`
- Updated `app/layout.tsx`
- Updated `app/page.tsx`
- Deleted `public/file.svg`
- Deleted `public/globe.svg`
- Added `public/models/desert_colliders.glb`
- Added `public/models/desert_explorer.glb`
- Added `public/models/desert_world.glb`
- Added `public/models/world_metadata.json`
- Deleted `public/next.svg`
- Deleted `public/vercel.svg`
- Deleted `public/window.svg`

## 3. 1611379 Added: Initial Configs

- Updated `.gitignore`
- Updated `app/globals.css`
- Updated `app/layout.tsx`
- Updated `app/page.tsx`
- Updated `bun.lock`
- Added `config/project.ts`
- Added `docs/ARCHITECTURE.md`
- Added `docs/ASSETS.md`
- Added `lib/world-metadata.ts`
- Updated `package.json`
- Added `scripts/validate-assets.ts`

## 4. a206058 Updated: models are updated a little

- Updated `public/models/desert_colliders.glb`
- Updated `public/models/desert_world.glb`
- Updated `public/models/world_metadata.json`

## 5. c617a18 Added: format command

- Updated `package.json`

## 6. aff5d35 Added: Initial Models and Camera Angles

- Updated `app/globals.css`
- Added `app/icon.svg`
- Updated `app/page.tsx`
- Added `components/debug/WorldDebug.tsx`
- Added `components/ui/DesertMark.tsx`
- Updated `docs/ARCHITECTURE.md`
- Added `features/camera/GameplayCamera.tsx`
- Added `features/player/ExplorerPreview.tsx`
- Added `features/world/DesertWorld.tsx`
- Added `features/world/Experience.tsx`
- Added `features/world/ExperienceCanvas.tsx`

## 7. 9643422 Added: Preserve exported model bytes across platforms

- Added `.gitattributes`

## 8. 97ae445 Updated: Track debug components and exclude local phase outputs

- Updated `.gitignore`

## 9. 9616585 Added: Document project context and development roadmap

- Added `docs/PROJECT_CONTEXT.md`
- Added `docs/ROADMAP.md`

## 10. e7bd9ae Updated: Link project workflow and handover instructions

- Updated `AGENTS.md`

## 11. 9969c28 Updated: Install Alegreya Sans and React Icons and register Bun test commands

- Updated `bun.lock`
- Updated `package.json`

## 12. 5ee9dad Updated: Synchronize world geometry with revised prop positions and colliders

- Updated `public/models/desert_colliders.glb`
- Updated `public/models/desert_world.glb`
- Updated `public/models/world_metadata.json`

## 13. 4697661 Updated: Validate character physics settings and navigation paths

- Updated `lib/world-metadata.ts`

## 14. 30f92fa Updated: Set portfolio title and search description

- Updated `config/project.ts`

## 15. 3a6ce1b Added: Reconstruct Rapier collision shapes from exported proxies

- Added `features/physics/proxies.ts`

## 16. 0909224 Added: Implement grounded movement and character collision handling

- Added `features/player/motion.ts`

## 17. d1b1944 Added: Exercise movement speed, stairs and collision boundaries

- Added `tests/physics.ts`

## 18. 571bf5e Added: Build detailed scenery colliders and pushable props

- Added `features/physics/scenery.ts`

## 19. 6d1a122 Added: Verify walkable routes and prop movement

- Added `tests/scenery.ts`

## 20. 213610d Added: Provide ambience and menu sound recordings

- Added `public/sounds/ambience.mp3`
- Added `public/sounds/close.mp3`
- Added `public/sounds/open.mp3`

## 21. de9b4dd Added: Mix ambience and interaction cues with visibility handling

- Added `features/audio/sound.ts`

## 22. 38952cc Added: Manage gameplay, exploration and audio state

- Added `stores/gameplay.ts`

## 23. fcd30b9 Added: Run fixed-step physics and synchronize moving props

- Added `features/physics/PhysicsScene.tsx`

## 24. fd7e426 Added: Render collision geometry for development diagnostics

- Added `components/debug/PhysicsLines.tsx`

## 25. c4f38e5 Updated: Expose physics diagnostics in the world inspector

- Updated `components/debug/WorldDebug.tsx`

## 26. 4f72b72 Added: Detect nearby destinations and test interactions

- Added `features/interactions/proximity.ts`
- Added `tests/interactions.ts`

## 27. 1ce3a2a Added: Parse portfolio content and define social links

- Added `features/portfolio/content.ts`
- Added `public/info.txt`

## 28. 9948fe3 Added: Supply project covers, portrait and social preview

- Added `public/images/cgpt_cover.webp`
- Added `public/images/ctree_cover.webp`
- Added `public/images/profile_picture.webp`
- Added `public/images/recstacy_26_ cover.webp`
- Added `public/images/social_sharing.jpg`
- Added `public/images/the_land_of_sand_cover.webp`

## 29. 96c2b1a Added: Supply sixteen tool and language logos

- Added `public/logos/blender.svg`
- Added `public/logos/cpp.svg`
- Added `public/logos/docker.svg`
- Added `public/logos/figma.svg`
- Added `public/logos/git.svg`
- Added `public/logos/go.svg`
- Added `public/logos/js.svg`
- Added `public/logos/linux.svg`
- Added `public/logos/nextjs.svg`
- Added `public/logos/ollama.svg`
- Added `public/logos/photoshop.svg`
- Added `public/logos/postgres.svg`
- Added `public/logos/python.svg`
- Added `public/logos/react.svg`
- Added `public/logos/threejs.svg`
- Added `public/logos/vscode.svg`

## 30. e5130ec Added: Render shared portfolio articles and contact links

- Added `features/portfolio/Article.tsx`

## 31. 09c4a74 Added: Build the interactive atlas and live minimap

- Added `features/portfolio/Atlas.tsx`

## 32. 0df394f Added: Handle keyboard movement and touch joystick input

- Added `features/input/TouchControls.tsx`
- Added `features/input/useKeyboard.ts`

## 33. 1e80c4e Added: Connect character motion and animation blending

- Added `features/player/Player.tsx`
- Added `features/player/PlayerModel.tsx`

## 34. 572677b Added: Implement pointer pan and pinch zoom controls

- Added `features/camera/useMapControls.ts`

## 35. 1315dd1 Added: Fade scenery obstructing the explorer and test camera routes

- Added `features/camera/visibility.ts`
- Added `tests/camera.ts`

## 36. 4342e3f Updated: Integrate player tracking, zoom and camera obstruction fading

- Updated `features/camera/GameplayCamera.tsx`

## 37. a6bdb15 Added: Animate desert lighting, foliage, water and landmark beacons

- Added `features/effects/DesertWeather.tsx`
- Added `features/effects/WorldEffects.tsx`

## 38. b93476d Added: Cull off-screen shadows and verify projected coverage

- Added `features/world/shadows.ts`
- Added `tests/shadows.ts`

## 39. e359589 Added: Build the responsive guide, pause menu and destination controls

- Added `features/interactions/DestinationUI.tsx`

## 40. 9552c86 Added: Provide the compass cursor and layered loading dunes

- Added `public/compass.svg`
- Added `public/dunes.svg`

## 41. 81235dd Updated: Style responsive gameplay, accessible reading and stitched canvas edges

- Updated `app/globals.css`

## 42. 917fbab Added: Provide site metadata, crawler rules and sitemap tests

- Added `app/robots.ts`
- Added `app/sitemap.ts`
- Added `lib/site.ts`
- Added `tests/seo.ts`

## 43. d4f4db1 Updated: Integrate the playable world, progressive loading and error recovery

- Updated `app/page.tsx`
- Updated `features/world/DesertWorld.tsx`
- Updated `features/world/Experience.tsx`
- Updated `features/world/ExperienceCanvas.tsx`

## 44. c3ad267 Deleted: Remove the superseded explorer preview

- Deleted `features/player/ExplorerPreview.tsx`

## 45. 9db65e0 Deleted: Remove the old SVG favicon

- Deleted `app/icon.svg`

## 46. ee12c32 Added: Supply the desert portfolio favicon

- Added `app/icon.png`

## 47. b7243e9 Updated: Set portfolio authorship and page metadata defaults

- Updated `app/layout.tsx`

## 48. 45b859f Added: Provide a server-rendered portfolio without WebGL

- Added `app/portfolio/page.tsx`

## 49. 3bca6ef Added: Record physics and locomotion verification

- Added `docs/physics/ABOUT_ME.jpg`
- Added `docs/physics/CONTACT.jpg`
- Added `docs/physics/INTRODUCTION.jpg`
- Added `docs/physics/PROJECTS.jpg`
- Added `docs/physics/README.md`
- Added `docs/physics/TECHNICAL_SKILLS.jpg`
- Added `docs/physics/building.jpg`
- Added `docs/physics/capsule.jpg`
- Added `docs/physics/diagnostics.jpg`
- Added `docs/physics/gameplay.jpg`
- Added `docs/physics/loading.jpg`
- Added `docs/physics/locomotion.webm`
- Added `docs/physics/performance.jpg`
- Added `docs/physics/plaza.jpg`
- Added `docs/physics/plazaWalk.jpg`
- Added `docs/physics/productionWalk.jpg`
- Added `docs/physics/proxies.jpg`
- Added `docs/physics/rocks.jpg`
- Added `docs/physics/running.jpg`
- Added `docs/physics/spawn.jpg`
- Added `docs/physics/workshopClose.jpg`

## 50. 33a7b0a Added: Record camera visibility and reset checks

- Added `docs/camera-review/README.md`
- Added `docs/camera-review/verified-ABOUT_ME.jpg`
- Added `docs/camera-review/verified-CONTACT.jpg`
- Added `docs/camera-review/verified-INTRODUCTION.jpg`
- Added `docs/camera-review/verified-PROJECTS.jpg`
- Added `docs/camera-review/verified-SOUTH.jpg`
- Added `docs/camera-review/verified-TECHNICAL_SKILLS.jpg`
- Added `docs/camera-review/verified-house.jpg`
- Added `docs/camera-review/verified-production.jpg`
- Added `docs/camera-review/verified-reset.jpg`

## 51. d5c36ba Added: Capture destination interaction regression checks

- Added `docs/interactions/ABOUT_ME.jpg`
- Added `docs/interactions/CONTACT.jpg`
- Added `docs/interactions/INTRODUCTION.jpg`
- Added `docs/interactions/PROJECTS.jpg`
- Added `docs/interactions/TECHNICAL_SKILLS.jpg`
- Added `docs/interactions/production.jpg`
- Added `docs/interactions/productionPrompt.jpg`
- Added `docs/interactions/prompt.jpg`
- Added `docs/interactions/reset.jpg`

## 52. b7950e8 Added: Document exploration, environmental effects and responsive layouts

- Added `docs/outpost/About Me.jpg`
- Added `docs/outpost/Contact Me.jpg`
- Added `docs/outpost/Contacts.jpg`
- Added `docs/outpost/Projects.jpg`
- Added `docs/outpost/Skills.jpg`
- Added `docs/outpost/desktop19.jpg`
- Added `docs/outpost/drag.jpg`
- Added `docs/outpost/fountain.jpg`
- Added `docs/outpost/guide.jpg`
- Added `docs/outpost/hud.jpg`
- Added `docs/outpost/json19.jpg`
- Added `docs/outpost/landMap.jpg`
- Added `docs/outpost/landPause.jpg`
- Added `docs/outpost/landSprint.jpg`
- Added `docs/outpost/loading19.jpg`
- Added `docs/outpost/map.jpg`
- Added `docs/outpost/night.jpg`
- Added `docs/outpost/pan.jpg`
- Added `docs/outpost/pause.jpg`
- Added `docs/outpost/perf3056-1280.jpg`
- Added `docs/outpost/perf3056-390.jpg`
- Added `docs/outpost/perf3057-1280.jpg`
- Added `docs/outpost/perf3057-390.jpg`
- Added `docs/outpost/phase14Morning.jpg`
- Added `docs/outpost/phase14Night.jpg`
- Added `docs/outpost/phase14Sunset.jpg`
- Added `docs/outpost/phone.jpg`
- Added `docs/outpost/phone19.jpg`
- Added `docs/outpost/phoneGuide.jpg`
- Added `docs/outpost/phoneMap.jpg`
- Added `docs/outpost/phoneView.jpg`
- Added `docs/outpost/pinch.jpg`
- Added `docs/outpost/pool.jpg`
- Added `docs/outpost/progress.jpg`
- Added `docs/outpost/prompt.jpg`
- Added `docs/outpost/quick.jpg`
- Added `docs/outpost/reader.jpg`
- Added `docs/outpost/readerMobile.jpg`
- Added `docs/outpost/tablet.jpg`
- Added `docs/outpost/tabletMap.jpg`
- Added `docs/outpost/tabletWide.jpg`
- Added `docs/outpost/visited.jpg`
- Added `docs/outpost/zoom.jpg`

## 53. afdcf4b Updated: Describe the current architecture and asset pipeline

- Updated `docs/ARCHITECTURE.md`
- Updated `docs/ASSETS.md`

## 54. bce54f1 Added: Record project decisions, progress and outstanding limitations

- Added `docs/DECISIONS.md`
- Added `docs/KNOWN_ISSUES.md`
- Added `docs/PROGRESS.md`

## 55. 59bacb7 Updated: Refresh the portfolio setup and usage guide

- Updated `README.md`

## 56. Added: Index project commits and their file changes

- Added `docs/COMMIT_HISTORY.md`
