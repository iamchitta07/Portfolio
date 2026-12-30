# The Developer's Outpost

An immersive 3D developer portfolio in development. Phase 10 lets you visit five destinations. Move within 1.5 m of a marker, then press E or click the prompt. Escape or Back to exploring closes the panel. See [camera checks](docs/camera-review/README.md). Move with WASD or arrow keys and hold either Shift to run. In development press R to reset. Append ?debug=1 during development for inspection. See [browser measurements and screenshots](docs/physics/README.md). See [progress](docs/PROGRESS.md) and the [roadmap](docs/ROADMAP.md).

Use Bun 1.3.14 and Node 20.9+ for the Next CLI. From the repository root run `bun install --frozen-lockfile`, then `bun run dev`. Open the URL printed by Next.

Run `bun run test:interactions`, `bun run test:camera`, `bun run test:physics`, `bun run validate:assets`, `bun run lint`, `bun run typecheck` and `bun run build` before committing. Use `bun run format` for source formatting and `bun run start` to serve a production build.

Read [architecture](docs/ARCHITECTURE.md), [decisions](docs/DECISIONS.md), [asset integrity](docs/ASSETS.md) and [known issues](docs/KNOWN_ISSUES.md) before integration.
