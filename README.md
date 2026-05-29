# ScarletWell Celebration · 2025–2026

Ambient looping presentation for the ScarletWell Celebration at Rutgers–New Brunswick on **June 9, 2026**. Designed to run continuously in the background of the event — every slide stands on its own and reads in 5–10 seconds from across the room.

## Quick start

```bash
npm install
npm run extract:all        # refresh /data/generated from the upstream source projects
npm run dev                # http://localhost:3000
```

For the event itself:

```bash
npm run build && npm run start
# then open the URL fullscreen on the display laptop and press F to fullscreen
```

## Keyboard controls

| Key | Action |
|-----|--------|
| `→` / `Space` | Next slide |
| `←` | Previous slide |
| `P` | Pause / resume auto-advance |
| `F` | Toggle fullscreen |

## Project structure

```
scarletwell-celebration-2026/
├── app/                       Next.js App Router entry
│   ├── layout.tsx
│   └── page.tsx               Loads data + renders Slideshow
├── components/
│   ├── Slideshow.tsx          Loop controller, transitions, keyboard nav
│   ├── layout/                SlideFrame, LogoCorner, Eyebrow, EditorialRule
│   └── slides/                Reusable slide templates
├── slides/
│   └── buildSlides.tsx        Slide registry — maps data → slide instances
├── assets/                    Originals (logos, photos, graphics)
├── public/
│   ├── logos/                 Logos served to the browser
│   └── photos/                Optional team & participant photos
├── data/
│   ├── generated/             Auto-extracted JSON (DO NOT EDIT)
│   ├── manual/                Hand-edited overrides (labels, photos, ordering)
│   └── exports/               Reserved for one-off exports
├── scripts/
│   ├── extract-psl.ts         Normalizes psl-dashboard CSVs → /data/generated
│   ├── extract-grants.ts      Normalizes SW-Studio JSON → /data/generated
│   └── lib/csv.ts             Shared CSV/JSON helpers
├── references/                Reference materials (Rutgers visual guide, etc.)
├── lib/
│   ├── data.ts                Server-only loader that merges generated + manual
│   └── types.ts               Shared types
├── styles/globals.css
├── tailwind.config.ts         Design tokens (colors, type scale)
└── README.md
```

## Source projects (read-only)

This presentation does **not** rebuild or duplicate the upstream projects. It reads from:

- **PSL Dashboard** — `/Users/vivian/Code/psl-dashboard/public/data/*.csv` (canonical participant master + competency + attendance + qualitative + wrap-up interviews)
- **SW Studio Overhaul** — `/Users/vivian/Code/SW-Studio-overhaul/src/lib/sample-data/scarletwell-cycle-data-v4-cleaned.json` (canonical grants ecosystem)

If you update either source, rerun `npm run extract:all`.

## Design system

- **Background** — warm off-white (`cream` `#FAF7F2`), occasionally `cream-deep` for section breaks.
- **Accent** — Rutgers Scarlet `#CC0033`. Used for thin editorial rules, eyebrow type, numerals, and quotation marks.
- **Type** — Source Serif 4 (display + headlines), Inter (body + eyebrow).
- **Logo** — ScarletWell logo lives in a single bottom-right corner on most slides. Never resized below 44px.
- **Motion** — Crossfade between slides (~900ms). No other motion.

The full Rutgers visual identity guide lives at `/references/rutgers-visual-guide.pdf`.

## Editing the show

Most show-time edits happen in `/data/manual`:

| File | Edit when… |
|------|------------|
| `slideshow-config.json` | Adjusting loop timing, hiding a slide, reordering, updating event meta |
| `recognition-labels.json` | Tweaking the editorial label on a person’s or team’s recognition slide |
| `photo-map.json` | Dropping a real photo into `/public/photos` and wiring it up |
| `quote-overrides.json` | Adding curated community quotes |

No code changes required. Refresh the browser.

## Adding photos

1. Drop a JPG/PNG into `/public/photos/` (recommended: `1200×1500`, portrait, 4:5).
2. Update `/data/manual/photo-map.json` with the filename.
3. Refresh. The recognition slide swaps from monogram to photo automatically.

## Validation

```bash
npm run lint               # Next/TS lint
npm run build              # Production build
npm run extract:all        # Source → /data/generated
```

## Content rules (important)

This is a **celebration and recognition event**. The presentation must NOT:

- rank programs or label “best” performers
- frame programs competitively
- over-emphasize efficiency optimization
- treat any one grant team (including Wellness Through Clay) as unique outside neutral repeat-program evolution sections

It SHOULD use positive institutional language: *Community Building, Leadership Growth, Sustained Engagement, Program Innovation, Peer Support Excellence, Reflection & Support, Faculty/Staff Partnership, Student Leadership.*

## Known TODOs / next polish pass

- [ ] Drop in real participant and team photos under `/public/photos`
- [ ] Curate 2–3 hero quotes per cohort/grant family and add to `quote-overrides.json`
- [ ] Add closing credit / thank-you slide listing partners and supporters
- [ ] Consider a single hero photo for the opening title slide
- [ ] Sanity-check competency question labels in `slides/buildSlides.tsx` (`prettyQuestion`) against the official Qualtrics survey
