# VELOCE Motors — Sports Car Showroom

A sleek dark sports-car showroom (React 19 + TypeScript + Vite + Tailwind v4),
bilingual EN/AR with a persisted language toggle and full RTL support.

## Source note (honest)

This is a **cover-frame-only build**: the source was a Facebook reel cover frame
(a dark cars site with a white sports car). Facebook's login wall blocked watching
the reel itself, so this site is a faithful *interpretation* of that type of
showroom — not a frame-by-frame copy of any video. All cars, prices and bookings
are fictional demo data, and all visuals are CSS/SVG (no external photos, no
copied source code).

It is deliberately distinct from the sibling `gwagon-showroom` project
(black G-Wagon, orange glow, scroll-driven piece-by-piece assembly): this one
features a white/silver sports car with a red accent, a model lineup with a
paint picker and trim configurator, and no scroll-assembly.

## Features

- **Hero** — large white sports car drawn as inline SVG (body, wheels, headlights,
  spoiler on the GT) on a dark reflective floor with a red glow; headline, key
  specs and CTAs.
- **Model lineup** — 3 sports cars (GT Coupe, Spyder roadster, S GT) with price,
  hp, 0–100 km/h, top speed and engine. Selecting a model updates the hero car,
  the performance stats and the configurator.
- **Paint picker** — 5 paints (Pearl White, Rosso Red, Liquid Silver, Racing
  Blue, Midnight Black). Picking one changes the hero car's SVG body colour
  instantly, with a price delta where applicable.
- **Performance stats** — horsepower, 0–100 time and top speed count up from 0
  when scrolled into view (IntersectionObserver + requestAnimationFrame).
- **Trim configurator** — wheels, leather interior, carbon aero, titanium
  exhaust and premium sound, each priced; toggling updates the live total in
  the summary panel.
- **Test-drive booking** — name, email, phone, model, future date only and time
  slot, all validated; success screen with a demo reference (e.g. `VEL-XXXXXX`).
  Bookings persist in localStorage and are listed under "My test drives" with
  cancel. Model/paint/options selection is also persisted.
- Bilingual EN/AR, language persisted in localStorage (`sports-car-showroom-lang`),
  `dir="rtl"` in Arabic. Every UI string goes through `locales/en/common.json`
  and `locales/ar/common.json` with exact key parity.

## How to run

```bash
npm install   # or use the symlinked node_modules already present
npm run dev   # development server
npm run build # production build -> dist/
npm run preview
```

## Verification

- `npm run build` passes; `dist/index.html` exists.
- Locale key parity checked with a script (both files have the same key set).
- `grep -c '{{' dist/assets/*.js` returns 0 (no literal placeholders).
