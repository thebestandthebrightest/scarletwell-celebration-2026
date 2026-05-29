# /data/manual

Hand-editable overrides for the ScarletWell Celebration presentation. The slideshow always merges manual files **on top of** the generated data — edit here to tweak labels, ordering, and assets without rerunning the extractor.

## Files

| File | Purpose |
|------|---------|
| `slideshow-config.json` | Loop timing, transition duration, hidden slide IDs, display order override, event meta. |
| `photo-map.json` | Maps participant IDs and grant project IDs to photo filenames in `/public/photos`. Leave `null` if no photo. |
| `recognition-labels.json` | Editorial label shown as eyebrow on each recognition slide. |
| `quote-overrides.json` | Add curated quotes to the community-quote and grant-quote slides. |

## Workflow

1. Run `npm run extract:all` to refresh `/data/generated` from the upstream PSL Dashboard + SW-Studio source projects.
2. Edit any of the files above as needed.
3. `npm run dev` to preview locally.
