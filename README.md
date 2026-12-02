# Smart GPS Buoy

A website for **Smart GPS Buoy**, a student innovation project at the
**University of Technology and Applied Sciences (UTAS) – Muscat, Oman**.

The project explores how a floating GPS-enabled buoy attached to fishing nets could help
fishermen find and recover lost fishing gear, reduce ghost fishing and protect marine life.

> **This is a student concept and interactive demonstration, not a commercially validated
> product.** Dimensions are preliminary (about 80 mm × 180 mm). Battery life, tracking range,
> certifications and field-test results have not been established; IP67 is a design target only.
> All map positions and telemetry are sample data. No live device is connected.

This is **version 2** of the site. Version 1 is kept in git under the tag `v1`
(`git checkout v1` to look at it, `git checkout main` to come back).

## What's on the site

| Page | Path | What it does |
| --- | --- | --- |
| Home | `/` | Live 3D waterline hero ("Lost nets don't stop fishing.") with the buoy, the Omani coast, underwater light and a net on the ring; product overview, inside view and system flow |
| Explore the Buoy | `/explore` | Engineering studio: Assembled, Exploded, Cutaway (with depth) and Wiring views, Day/Night lighting, Open/Close housing, component inspector and an inventory of 26 parts. Falls back to still renders if WebGL is unavailable |
| How It Works | `/how-it-works` | Three-step recovery process, interactive system architecture (satellites → GNSS → ESP32 → LTE → internet → API → database → website) and the engineering questions still open |
| GPS Map | `/map` | Tracking dashboard: three demo buoys off Muscat, telemetry card (device ID, position, last update, connection, battery, GPS fix), manual coordinates with validation, copy, Google Maps link, zoom/pan/reset, night chart colours and a visible basemap-failure state with Retry |
| About Us | `/about` | The team's story, what the project is and what it is not yet |

## Tech stack

React 19, Vite 8, TypeScript, Tailwind CSS 4, Three.js, React Three Fiber, Drei, Leaflet,
React Leaflet, React Router and OpenStreetMap tiles. Fonts (Instrument Sans and Geist Mono) are
bundled from npm via Fontsource, so nothing is loaded from a font CDN.

There is **no backend, database, authentication, paid API or API key**. The only external
request at runtime is for OpenStreetMap tiles on the GPS Map page.

## Requirements

- **Node.js 20.19 or newer** (Node 22 LTS recommended; see `.nvmrc`)
- npm (comes with Node.js)

## Run it locally

```bash
cd smart-gps-buoy
npm ci            # install the exact dependency versions from package-lock.json
npm run dev       # start the development server
```

Open **http://localhost:5173**.

Always run `npm ci` on the computer you work on. Do not copy a `node_modules` folder from
another computer or operating system.

### Production build and local preview

```bash
npm run build     # type-checks with TypeScript, then builds into dist/
npm run preview   # serves dist/ at http://localhost:4173
```

## Useful address options

| Add to the address | Effect |
| --- | --- |
| `?nowebgl` | Shows the no-WebGL fallback (still renders instead of 3D) |
| `?quality=low` or `?quality=high` | Forces the 3D quality level (it is chosen automatically otherwise) |
| `/explore?render=assembled` (also `exploded`, `cutaway`, `wiring`) | Hides the studio controls, for taking still images |
| `/?poster` | Shows only the still hero image, without the live 3D scene |
| `/?clean` | Hides the hero text, for capturing a new poster image |
| `?debug` | Exposes `window.__studio` and `window.__wires` in the browser console for testing |

## Project structure

```
smart-gps-buoy/
├── index.html                    Page shell, meta tags, Open Graph image, favicon
├── public/
│   ├── hero/                     Still hero images shown before (or instead of) the live scene
│   ├── renders/                  Still renders of the buoy for the homepage and WebGL fallback
│   └── og-image.jpg, favicon.svg, apple-touch-icon.png, robots.txt
├── src/
│   ├── App.tsx                   Routes; the 3D and map pages are lazy-loaded
│   ├── index.css                 Design tokens (colours, type, buttons, badges), Leaflet styling
│   ├── components/               Header, footer, icons, loading and error states
│   ├── features/
│   │   ├── hero/                 Homepage 3D waterline scene (water shader, coast, net, split render)
│   │   ├── buoy/
│   │   │   ├── model/            dimensions.ts, parts.ts (names, roles, status), wiring.ts
│   │   │   ├── geometry/         Mechanical, Electronics and Wiring meshes, materials, textures
│   │   │   ├── scene/            Canvas, camera, lights, animation, cutaway and highlighting
│   │   │   ├── ui/               Inspector, Inventory, WiringLegend, StatusBadge, fallback
│   │   │   └── BuoyStudio.tsx    The Explore page layout and controls
│   │   ├── architecture/         Interactive system architecture diagram
│   │   ├── telemetry/            Data provider interface, demo data, optional HTTP provider
│   │   └── map/                  Dashboard, Leaflet map, coordinate validation and formatting
│   ├── hooks/, lib/              Page titles, reduced motion, clipboard, navigation items
│   └── pages/                    One component per route
├── vercel.json                   Vercel build settings and SPA rewrites
└── package.json / package-lock.json
```

## Making changes

| To change… | Edit |
| --- | --- |
| Buoy dimensions (all in millimetres) | `src/features/buoy/model/dimensions.ts` |
| Component names, explanations and Proposed / Candidate status | `src/features/buoy/model/parts.ts` |
| How far parts move in Exploded view | the `explode` offsets in `parts.ts` |
| Cable routes and colours | `src/features/buoy/model/wiring.ts` |
| Shapes and materials of parts | `src/features/buoy/geometry/` |
| Demo buoys and sample telemetry | `src/features/telemetry/demoProvider.ts` (keep positions in the sea) |
| Initial map area | `MUSCAT_BOUNDS` in `src/features/map/coordinates.ts` |
| Colours and fonts | the `@theme` block at the top of `src/index.css` |
| Page text | `src/pages/` |

If you change the 3D model, update the still images in `public/renders/` and `public/hero/`
(they are screenshots of `/explore?render=…` and `/?clean`), because they are shown on the
homepage and when WebGL is unavailable.

## Connecting real GPS data

The map reads buoys through a small provider interface (`src/features/telemetry/types.ts`).
By default it uses `demoProvider`. To use a real backend later:

1. Build a server (not part of this project) that returns JSON from `GET <base-url>/buoys`, in
   the format described at the top of `src/features/telemetry/httpProvider.ts`.
2. Set the environment variable `VITE_TELEMETRY_API_URL` to that base URL, locally in a
   `.env.local` file or in Vercel's project settings.

Authentication, validation and rate limiting belong on the server. Never put secret keys in
this frontend: anything in a `VITE_` variable is visible to everyone who opens the site.

## Put the project on GitHub

1. Sign in to GitHub and create a new, empty repository (for example `smart-gps-buoy`).
   Don't add a README, `.gitignore` or licence there; the project already has them.
2. In a terminal, inside the `smart-gps-buoy` folder (the project already has a local git
   history, including the `v1` tag):

   ```bash
   git remote add origin https://github.com/<your-username>/smart-gps-buoy.git
   git branch -M main
   git push -u origin main --tags
   ```

`node_modules/` and `dist/` are ignored by `.gitignore` and should not be committed.

## Deploy on Vercel

1. Sign in to [vercel.com](https://vercel.com) with the GitHub account that owns the repository.
2. Choose **Add New… → Project** and import the repository.
3. Vercel reads `vercel.json`, so the settings should already be:
   Framework **Vite**, Install **`npm ci`**, Build **`npm run build`**, Output **`dist`**.
4. No environment variables are needed for the demo. Click **Deploy**.

`vercel.json` rewrites every path to `index.html`, so direct links such as `/map` work.
After the first deployment, change the `og:image` value in `index.html` to the absolute URL
(e.g. `https://your-domain.vercel.app/og-image.jpg`) so social previews work everywhere.

## Notes

- **Map tiles.** The public OpenStreetMap tile server needs an internet connection and is meant
  for light use under the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
  If tiles cannot load, the map says so, shows a blank grid and keeps markers, coordinates,
  copying and Google Maps links working. For heavy traffic, use a dedicated tile provider
  (the URL is in `src/features/map/MapView.tsx`).
- **Accessibility.** Keyboard control of the 3D studio (arrows rotate, + / − zoom, 0 resets,
  Escape clears the selection), visible focus, a skip link, 44 px touch targets, accessible form
  errors and `prefers-reduced-motion` support.
- **Performance.** The 3D studio and map are code-split. The studio renders only when something
  changes; the homepage scene pauses when it is off-screen or the tab is hidden, and a still
  image is shown first.

## Licences

The code depends only on open-source packages (MIT, Apache-2.0, BSD or SIL OFL for fonts).
Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available
under the Open Database License.
