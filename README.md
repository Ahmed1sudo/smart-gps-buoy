# Smart GPS Buoy

A website for **Smart GPS Buoy**, a student innovation project at the
**University of Technology and Applied Sciences (UTAS) – Muscat, Oman**.

The project explores how a floating GPS-enabled buoy attached to fishing nets could help
fishermen find and recover lost fishing gear, reduce ghost fishing and protect marine life.

> **This is a student concept and interactive demonstration, not a commercially validated
> product.** No dimensions, battery life, tracking range, certifications or field-test results
> have been established. All map positions are sample data; no live device is connected.

## What's on the site

| Page | Path | What it does |
| --- | --- | --- |
| Home | `/` | The waterline hero ("Lost nets don't stop fishing.") and a short explanation of ghost fishing |
| Explore the Buoy | `/explore` | Interactive 3D model (Three.js / React Three Fiber / Drei): rotate, zoom, reset, Assembled / Exploded views, Day / Night lighting and per-component descriptions. Falls back to a concept drawing if WebGL is unavailable |
| How It Works | `/how-it-works` | The proposed three-step recovery process and the open questions still to solve |
| GPS Map | `/map` | Leaflet + OpenStreetMap map with three sample buoys off Muscat, manual coordinate entry with validation, copy-to-clipboard and reset view |
| About Us | `/about` | The team's story, written as students at UTAS Muscat |

## Tech stack

React 19, Vite 8, TypeScript, Tailwind CSS 4, Three.js, React Three Fiber, Drei, Leaflet,
React Leaflet, React Router and OpenStreetMap tiles. Fonts (Archivo and Source Serif 4) are
bundled from npm via Fontsource, so nothing is loaded from Google or any other font CDN.

There is **no backend, database, authentication, paid API or API key**. The only external
request at runtime is for OpenStreetMap map tiles on the GPS Map page.

## Requirements

- **Node.js 20.19 or newer** (Node 22 LTS recommended; see `.nvmrc`)
- npm (comes with Node.js)

Check with `node -v`.

## Run it locally

```bash
cd smart-gps-buoy
npm ci            # install the exact dependency versions from package-lock.json
npm run dev       # start the development server
```

Open the address Vite prints, normally **http://localhost:5173**.

### Production build and local preview

```bash
npm run build     # type-checks with TypeScript, then builds into dist/
npm run preview   # serves dist/ at http://localhost:4173
```

`npm run typecheck` runs the TypeScript check on its own.

## Project structure

```
smart-gps-buoy/
├── index.html                 Page shell, meta description, Open Graph tags, favicon
├── public/                    Static files copied as-is (favicon, OG image, robots.txt)
├── src/
│   ├── main.tsx               App entry (router + global CSS)
│   ├── App.tsx                Routes, lazy loading of the 3D and map pages
│   ├── index.css              Design tokens (colours, fonts), buttons, motion, Leaflet styling
│   ├── lib/site.ts            Navigation items and site name
│   ├── hooks/                 usePageMeta, useReducedMotion, useClipboard
│   ├── components/
│   │   ├── layout/            SiteHeader (incl. mobile menu), SiteFooter
│   │   ├── common/            ErrorBoundary, PageLoading, BuoyGlyph, ChevronCircle
│   │   └── illustrations/     SVG buoy at the waterline, sea surface, recovery steps
│   ├── features/
│   │   ├── buoy3d/            3D viewer: BuoyViewer (UI), BuoyScene (canvas, camera, lights),
│   │   │                      BuoyModel (geometry), buoyParts.ts (names + descriptions),
│   │   │                      textures.ts, webgl.ts, BuoyFallback
│   │   └── map/               GpsMapDashboard (UI), MapView (Leaflet), sampleBuoys.ts,
│   │                          coordinates.ts (validation + formatting)
│   └── pages/                 One component per route
├── vercel.json                Vercel build settings and SPA rewrites
└── package.json / package-lock.json
```

## Making changes

| To change… | Edit |
| --- | --- |
| Component names or descriptions in the 3D viewer | `src/features/buoy3d/buoyParts.ts` |
| How far parts separate in Exploded View | `explodeOffset` in `buoyParts.ts` |
| The buoy's 3D shape and materials | `src/features/buoy3d/BuoyModel.tsx` (`HOUSING_PROFILE` is the body outline) |
| Sample buoy positions | `src/features/map/sampleBuoys.ts` (keep them in the sea) |
| Initial map area | `MUSCAT_BOUNDS` in `sampleBuoys.ts` |
| Colours and fonts | the `@theme` block at the top of `src/index.css` |
| Page text | the files in `src/pages/` |
| Navigation labels | `src/lib/site.ts` |

### Using your own concept image for the 3D fallback

When WebGL is not available, the Explore page shows an SVG concept drawing. To show a photo or
render instead, save it as `public/images/buoy-concept.jpg` and set `USE_PHOTO = true` in
`src/features/buoy3d/BuoyFallback.tsx`.

### Testing the 3D fallback

Add `?nowebgl` to the address, e.g. `http://localhost:5173/explore?nowebgl`.

## Put the project on GitHub

1. Sign in to GitHub and create a new, empty repository (for example `smart-gps-buoy`).
   Don't add a README, `.gitignore` or licence there; the project already has them.
2. In a terminal, inside the `smart-gps-buoy` folder:

   ```bash
   git init
   git add .
   git commit -m "Smart GPS Buoy website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/smart-gps-buoy.git
   git push -u origin main
   ```

`node_modules/` and `dist/` are ignored by `.gitignore` and should not be committed.

## Deploy on Vercel

1. Sign in to [vercel.com](https://vercel.com) with the GitHub account that owns the repository.
2. Choose **Add New… → Project** and import the `smart-gps-buoy` repository.
3. Vercel reads `vercel.json`, so the settings should already be:
   - Framework Preset: **Vite**
   - Install Command: **`npm ci`**
   - Build Command: **`npm run build`**
   - Output Directory: **`dist`**
4. No environment variables are needed. Click **Deploy**.

`vercel.json` rewrites every path to `index.html`, so direct links such as `/map` and browser
refreshes work after deployment.

### After the first deployment

- Social previews: some sites need an absolute image URL. Once you know your domain, change the
  `og:image` value in `index.html` to e.g. `https://your-domain.vercel.app/og-image.jpg`.
- Every push to the `main` branch triggers a new deployment automatically.

## Updating the website later

```bash
git pull                 # get the latest version
npm ci                   # only needed if package-lock.json changed
npm run dev              # make and check your changes
npm run build            # make sure the production build still passes
git add .
git commit -m "Describe your change"
git push                 # Vercel redeploys automatically
```

## Notes

- **Map tiles.** The map uses the public OpenStreetMap tile server, which needs an internet
  connection and is meant for light use under the
  [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/). If tiles cannot
  load, the map shows a notice and the markers and coordinates keep working. For heavy traffic,
  switch the tile URL in `src/features/map/MapView.tsx` to a dedicated tile provider.
- **Accessibility.** Keyboard navigation (including arrow-key rotation of the 3D model), visible
  focus states, a skip link, accessible form errors and `prefers-reduced-motion` support are
  built in.
- **Performance.** The 3D viewer and map are code-split and load only on their own pages. The 3D
  canvas renders on demand rather than continuously.

## Licences

The code depends only on open-source packages (MIT, Apache-2.0, BSD or SIL OFL for fonts).
Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available
under the Open Database License.
