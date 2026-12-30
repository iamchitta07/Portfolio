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

## Phase 8 checkout manifest

The earlier manifest is historical. Three files already differed on entry to Phase 8. All four matched the current Downloads/portfolio_game_assets files byte for byte and retained the following hashes through implementation.

| File | Bytes | SHA-256 |
|---|---:|---|
| desert_colliders.glb | 1509916 | 833F5524E437A35FBB169257A19C99EF9241FF17B7252A465AE974AC7ADE9230 |
| desert_explorer.glb | 289552 | 5044B8208DF49AFD7C53C32A0BF068671199A94E24286D88FEECBB0AF83FFF7A |
| desert_world.glb | 16650556 | 030029799F8089459D9ADD3B54BC07819A18FD01ADCAE5E960ECA54A9AA485B3 |
| world_metadata.json | 108877 | 077B76A824E5746437F7EAB6E1A948D7B8E778DF2A3059241D2871D86E06E19F |

## Phase 9 entry and exit hashes

The current exports matched Downloads. These hashes were identical before and after camera work.

| File | Bytes | SHA-256 |
|---|---:|---|
| desert_colliders.glb | 1509932 | C3171B14E8F56207314E9163575280050A11056865472EC524727253ACF00D99 |
| desert_explorer.glb | 289552 | 5044B8208DF49AFD7C53C32A0BF068671199A94E24286D88FEECBB0AF83FFF7A |
| desert_world.glb | 16650576 | 144AF34129BA65D9330ADBACB46D825D864B9B61C12E03365E16FEA24B9F9269 |
| world_metadata.json | 108894 | 752D957E9D6B41B62F703D0A5CC51C017E7D9CAC383030A00F5F66B4B000D9B8 |
