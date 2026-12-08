# Raiyan Islam Rafi · 3D Portfolio

An interactive scroll portfolio built around a real 3D Nissan GT-R. The car drives in, its wheels keep rolling, and as you scroll it comes apart piece by piece: the front lights and grille, the wheels and brakes, the body shell and glass. Each stage reveals one part of Raiyan's story. Click any part of the car to jump to its section.

Built with [Vite](https://vite.dev) and [three.js](https://threejs.org). No framework, no tracking, fonts self-hosted.

## Features

- **Real 3D model** (glTF), compressed from 1.1 MB to about 280 KB with meshopt + WebP.
- **Scroll timeline**: camera orbit, car pose and the exploded view are all driven by one keyframe table in `src/config.js`.
- **Always moving**: drive-in intro, rolling wheels, passing lane markings, gentle idle sway.
- **Clickable parts** with hover labels: body, headlights and grille, wheels and brakes, glass and cabin, tail lights.
- **Paint picker**: Bayside blue, Midnight purple, Pearl white, Sunset orange (remembered per visitor).
- **Responsive**: side panels on desktop, bottom sheets on phones.
- **Accessible**: real headings and sections, skip link, keyboard navigation (arrows, Page Up/Down, Home/End), focus styles, light and dark mode.
- **Graceful fallbacks**: without JavaScript or WebGL, or if the model fails to load, the page becomes a clean, readable one-column page. `prefers-reduced-motion` turns off the intro and idle motion.
- **Fast first paint**: three.js and the model are lazy-loaded after the text is on screen, with a progress bar.

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # local dev server at http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build
```

## Project structure

```
.
├── index.html                 # Page markup and all portfolio text
├── public/
│   ├── favicon.svg
│   └── models/nissan-gtr.glb  # Optimised model served to the browser
├── assets/source/             # Original model, input for the optimiser
├── scripts/optimize-model.mjs # glTF pipeline: rename parts, WebP, meshopt
├── src/
│   ├── main.js                # Entry: capability checks, UI wiring, lazy 3D
│   ├── config.js              # Steps, scroll timeline, part map, paints
│   ├── scene/
│   │   ├── experience.js      # Frame loop: scroll -> car, camera, panels
│   │   ├── stage.js           # Renderer, camera, lights, environment, ground
│   │   ├── car.js             # Load + rig the GT-R (parts, wheels, paint)
│   │   ├── road.js            # Moving lane markings
│   │   └── picking.js         # Hover labels and click-to-jump
│   ├── ui/
│   │   ├── steps.js           # Section dots, scroll mapping, keyboard
│   │   ├── panels.js          # Panel / hero fades
│   │   └── paint.js           # Paint colour picker
│   ├── utils/                 # env checks, math helpers
│   └── styles/                # base.css, layout.css, components.css
└── .github/workflows/deploy.yml  # GitHub Pages deployment
```

## Editing content

- **Text**: edit the `<section class="panel">` blocks in `index.html`. Keep the `data-step` numbers 1 to 5.
- **Animation**: tune `TIMELINE` and `EXPLODE` in `src/config.js`. Each array has one value per step (hero + 5 sections).
- **Paint colours**: edit `PAINTS` in `src/config.js`.
- **Colours and fonts**: CSS variables at the top of `src/styles/base.css`.

## Replacing the 3D model

1. Put the new `.glb` in `assets/source/` and update `SRC` in `scripts/optimize-model.mjs`.
2. Map its node names to the part names the code expects (`body_paint`, `front_*`, `rear_*`, `glass_*`, `wheel_FR_*`, `wheel_FL_*`, `wheel_R_*`, `caliper_*`) in the `RENAME` table.
3. Run `npm run optimize:model`.

## Deployment

The build is fully static and uses relative paths, so `dist/` works on any host.

- **GitHub Pages**: push to `main`, then in the repository go to *Settings → Pages → Source* and choose **GitHub Actions**. The included workflow builds and publishes the site.
- **Netlify / Vercel / Cloudflare Pages**: build command `npm run build`, output folder `dist`.

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop and mobile). Browsers without WebGL get the static layout.

## Credits and licence

© 2026 Raiyan Islam Rafi. All rights reserved. Made by [Muaz Ibn Kamal](https://github.com/Muaz-Ibn-Kamal).

- Code: MIT, see [LICENSE](LICENSE).
- 3D model: [“Nissan GT-R”](https://sketchfab.com/3d-models/nissan-gt-r-5f5781614c6f4ff4b7cb1d3cff9d931c) by [iSteven](https://sketchfab.com/OneSteven), licensed [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Attribution is shown in the site footer. **Non-commercial use only**: fine for a personal portfolio; replace the model before using this in a paid or commercial product.
- Fonts: Barlow Condensed and Source Sans 3 (SIL Open Font License), self-hosted via Fontsource.
