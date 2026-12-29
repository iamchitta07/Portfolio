# ASSETS

Source Downloads/portfolio_game_assets matched public/models byte for byte by size and SHA-256. Preserve originals. Run `bun run validate:assets` after changes. The validator targets these indexed GLB 2 exports. It inspects JSON and accessor counts without rendering or decoding vertex buffers.

World has 381 nodes, 96 meshes, 375 instances, 324,325 triangles, 28 materials and 63 embedded images. Explorer has 27 nodes, five meshes, 20 joints, 6,152 triangles, eight materials and Idle, Walk, Run, Wave and Interact. Metadata bounds report ground level to 1.804 m. Collider geometry has 23,796 triangles over 175 proxies (69 cuboids, 82 convex hulls, 23 cylinders and one terrain trimesh).

Metadata 1.0.0 records assets, units, coordinate conventions, bounds, dimensions, playerSpawn, character controller settings, interactions, camera, colliders, statistics and navigation. Blender (x,y,z) already became glTF (x,z,-y). Use Y-up meters directly. PLAYER_SPAWN is [-4.5, 0.003, 15]. Local +Z faces -Z at yaw π. Read interaction positions from interactions[].position.gltf. Collider translations are centers and dimensions are full lengths.

## Verified manifest

| File | Bytes | SHA-256 |
|---|---:|---|
| desert_colliders.glb | 1509916 | 38C2FD0421341B8CC4F9886C3BEA42694DF77F9855D7CE88EFE30B14A5499283 |
| desert_explorer.glb | 289552 | 5044B8208DF49AFD7C53C32A0BF068671199A94E24286D88FEECBB0AF83FFF7A |
| desert_world.glb | 16650552 | 708C87241EF1FE5B6ED7A67E3A2695CC74567A4A49FD322258AFA390AD7B695D |
| world_metadata.json | 108896 | 7663589D261F69FD8B35CEEC3413EB39AFEB73DF7C625E1E82D71C9AFD68809F |
