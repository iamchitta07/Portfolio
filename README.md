# The Land of Sand 🐫

Explore Chittajit Nath’s developer portfolio as a desert settlement. Walk through the arrival gate, visit the workshop to see projects, or head to the forge to explore the tools behind them. Five glowing landmarks lead to Introduction, Projects, Skills, About Me, and Contact Me.

The same content is available at `/portfolio` as a standard HTML page. It works without JavaScript or WebGL.

![The explorer at the arrival gate with a glowing landmark and a live minimap](docs/outpost/desktop19.jpg)

## Run locally

Install [Git](https://git-scm.com/), [Node.js](https://nodejs.org/) 20.9 or newer, and [Bun](https://bun.sh/). The project uses Bun 1.3.14 for package management. Use a browser with WebGL 2 for the interactive view.

```sh
git clone https://github.com/iamchitta07/Portfolio.git
cd Portfolio
bun install --frozen-lockfile
bun run dev
```

Open the address printed by Next.js. The default routes are [the 3D world](http://localhost:3000/) and [the standard portfolio](http://localhost:3000/portfolio). If port 3000 is busy, use the port shown in the terminal. Press Ctrl+C to stop the server.

No API keys, database, or Blender installation are required. The repository includes the exported 3D models, collision geometry, textures, images, and audio.

## Explore the settlement

Choose **Practice** on your first visit to try the controls. You can reopen the guide from the pause menu.

| Action | Desktop | Phone or tablet |
| --- | --- | --- |
| Move | WASD or arrow keys | Drag the joystick |
| Sprint | Hold Shift while moving | Tap Sprint to toggle |
| Pan and zoom | Drag and scroll | Drag and pinch |
| Visit a glowing landmark | Press E or click the prompt | Tap View when it appears |
| Browse all five sections | Press M or click the minimap | Tap the minimap or Map |
| Pause or change settings | Escape or the menu button | Tap the menu button |
| Return to the gate | Press R | Choose Return to the gate in the pause menu |

Browsing the map opens any section. Interacting at a landmark marks it explored. Returning to the gate keeps that progress until you reload the page. Volume settings are saved in the browser.

## How it works

Next.js and TypeScript serve both views. React Three Fiber renders the Three.js scene, Rapier handles movement and collisions, and Zustand shares game state between the scene and the interface.

| Location | What to find there |
| --- | --- |
| [app/](app/) | Routes, styling, metadata, robots rules, and sitemap |
| [features/](features/) | World rendering, camera, player, physics, controls, audio, and portfolio UI |
| [stores/](stores/) | Shared gameplay state |
| [public/models/](public/models/) | Blender exports and world metadata |
| [tests/](tests/) | Gameplay, rendering, and SEO regression checks |

See the [architecture](docs/ARCHITECTURE.md), [asset notes](docs/ASSETS.md), and [known issues](docs/KNOWN_ISSUES.md) for implementation details.

## Customize the content

1. Edit [public/info.txt](public/info.txt) for the introduction, biography, profile photo path, and projects. Preserve the field names, numbered project entries, and line breaks expected by the [parser](features/portfolio/content.ts).
2. Update social links, email, and résumé in [content.ts](features/portfolio/content.ts). Edit skills and availability in [Article.tsx](features/portfolio/Article.tsx). Both views use these components.
3. Replace personal images in [public/images/](public/images/) and skill icons in [public/logos/](public/logos/). Update the references if filenames change.
4. Update the site identity in [config/project.ts](config/project.ts), [layout.tsx](app/layout.tsx), and the [standard portfolio](app/portfolio/page.tsx). Check visible names in the loading screen, guide, and atlas before publishing.

Files under `public/` are publicly accessible. Keep credentials and private information out of this directory.

## Verify changes

Run these commands from the repository root.

```sh
bun run lint
bun run typecheck
bun run validate:assets
bun run test:physics
bun run test:scenery
bun run test:camera
bun run test:interactions
bun tests/shadows.ts
bun tests/seo.ts
```

Use `bun run format` to format the source files. For the camera and physics inspector, open [debug mode](http://localhost:3000/?debug=1) while the development server is running.

## Preview a production build

Local development works without environment variables. When you have a public domain, set `SITE_URL` in your hosting environment or in `.env.local` before building. Replace the example with your own origin.

```dotenv
SITE_URL=https://example.com
```

Next.js uses this value for canonical URLs, social preview images, and sitemap entries. Rebuild after changing it or editing portfolio content.

```sh
bun run build
bun run start
```

If the 3D world fails to load, try **Reload scene**, check that WebGL 2 is available, and run `bun run validate:assets`. The standard portfolio remains available at `/portfolio`.

## License and credit

Reuse is subject to the [Portfolio Attribution License](LICENSE). Keep the license with redistributed copies and show a visible credit on any published site based on this portfolio. For example, place this in your footer or About page.

```html
<a href="https://github.com/iamchitta07/Portfolio">Original portfolio by Chittajit Nath</a>
```

## Author

**Chittajit Nath**<br>
NIT Durgapur
