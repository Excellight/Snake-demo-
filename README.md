# Snake Arcade

A polished, responsive Snake arcade built with browser-native HTML, CSS, Canvas, and JavaScript. It is a static site: there is no server, database, build dependency, or account required at runtime.

## Play locally

- Open `index.html` directly in a modern browser, or serve the project directory with any static file server.
- For example, with Python: `python3 -m http.server 8000`, then open `http://localhost:8000`.
- Use arrow keys or WASD on desktop. Swipe on the board or use the on-screen D-pad on touch devices. Press Space to pause or resume.

## Build

Node.js 20 or newer is used only to assemble the static production folder. No npm packages are required.

```sh
npm run build
```

The output is written to `dist/`. The page and all scripts use relative URLs, so the build works from a GitHub Pages project path as well as a root domain. `dist/` is generated and is not committed.

## Deploy to GitHub Pages

1. Push the repository to GitHub (the default deployment workflow expects the `main` branch).
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Push to `main`, or start **Deploy Snake Arcade to GitHub Pages** from the **Actions** tab. The workflow builds `dist/` and publishes it.
4. Open the Pages URL shown in the workflow deployment or in **Settings → Pages**.

The workflow needs the repository’s Pages and Actions permissions; an organization may need to allow GitHub Actions deployments. The site does not use a server, paid service, or external runtime asset.

## What’s in the arcade

- Home dashboard, play setup, world map, mode selection, customization, achievements, statistics, and settings.
- Five themed worlds with three progressively unlocked levels apiece and obstacle layouts.
- Adventure, Classic, Time Attack, Survival, and Challenge game modes.
- Canvas Snake with collision and growth rules, pause/restart, keyboard/swipe/D-pad input, and apple, golden, bonus, speed, slow-motion, and shield collectibles.
- Seven snake skins, achievement rewards, local profile, saved settings, and best scores.
- Optional synthesized sound effects; effects are silent until enabled. Background music is not included.

Progress and preferences are stored in this browser’s `localStorage`; they do not sync across devices and can be removed by clearing browser storage. Resetting progress in Settings permanently clears this browser’s arcade save after confirmation.
