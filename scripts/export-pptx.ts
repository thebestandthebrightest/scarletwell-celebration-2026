#!/usr/bin/env tsx
// Generates an editable .pptx from the same data layer the web app uses.
// Run: npm run export:pptx
// Output: exports/scarletwell-celebration-2026.pptx

import PptxGenJS from "pptxgenjs";
import path from "path";
import fs from "fs";

// ── DATA LOADING ─────────────────────────────────────────────────────────────

const ROOT = path.resolve(process.cwd());
const GEN = path.join(ROOT, "data", "generated");
const MAN = path.join(ROOT, "data", "manual");

function readJson<T>(p: string): T {
  return JSON.parse(fs.readFileSync(p, "utf8")) as T;
}

const pslSummary    = readJson<any>(path.join(GEN, "psl-summary.json"));
const pslParticipants = readJson<any[]>(path.join(GEN, "psl-participants.json"));
const pslCompetency = readJson<any[]>(path.join(GEN, "psl-competency-averages.json"));
const pslThemes     = readJson<any[]>(path.join(GEN, "psl-themes.json"));
const grantsProjects  = readJson<any[]>(path.join(GEN, "grants-projects.json"));
const grantsEcosystem = readJson<any>(path.join(GEN, "grants-ecosystem.json"));
const grantsComparison = readJson<any>(path.join(GEN, "grants-comparison.json"));
const sConfig       = readJson<any>(path.join(MAN, "slideshow-config.json"));
const recLabels     = readJson<any>(path.join(MAN, "recognition-labels.json"));

const LOGO_PATH = path.join(ROOT, "public", "logos", "scarletwell-logo.png");
const LOGO_EXISTS = fs.existsSync(LOGO_PATH);

// ── LAYOUT ───────────────────────────────────────────────────────────────────
// All units in inches. 16:9 slide is 13.33 × 7.5.
// Margins are tighter than the web SlideFrame because PowerPoint
// renders type ~15% larger than browser rendering of the same point size,
// so safe-area is the priority over editorial whitespace.

const W  = 13.33;
const H  = 7.5;
const ML = 1.0;
const MR = 1.0;
const MT = 0.85;
const MB = 0.95;  // ample room for logo without crowding content
const CW = W - ML - MR;
const CH = H - MT - MB;

// ── PALETTE ──────────────────────────────────────────────────────────────────

const C = {
  cream:   "FAF7F2",
  deep:    "F4EFE7",
  scarlet: "CC0033",
  ink:     "1A1A1A",
  soft:    "3A3A3A",
  mute:    "6B6B6B",
  line:    "E5E1DC",
} as const;

// ── FONTS ────────────────────────────────────────────────────────────────────

const SERIF = "Georgia";
const SANS  = "Calibri";

// PPT-tuned typography scale. Points sized for PowerPoint's literal
// rendering — Georgia and Calibri at the same point size read noticeably
// larger than Source Serif 4 / Inter in a browser, so the entire scale
// is compressed compared to the web deck.
const PT = {
  // Title slides
  titleHero:    36,   // main hero (was 52)
  titleSection: 24,   // section closer (was ~40)

  // Manifesto / recognition
  display:      24,   // section header title (was 38)
  nameLarge:    22,   // recognition names — standard
  nameMedium:   18,   // longer recognition names
  nameSmall:    16,   // very long team names
  headline:     18,   // KPI / bar / comparison titles (was 28)

  // Body & roster
  manifestoBody: 13,  // italic body under section header (was 15)
  affiliation:   11,  // role / affiliation line (was 12)
  rosterStd:     12,  // roster name (sparse blocks)
  rosterDense:    9,  // roster name (dense blocks)

  // Quotes — biggest reduction; these were the worst offenders
  quotePsl:     16,   // PSL centerpiece (was 22, dropped ~27%)
  quoteTeam:    10,   // team inline (was 12)

  // Stats / comparison numbers
  statValue:    32,   // big KPI number (was 48)
  compStd:      18,   // comparison value, standard row (was 19)
  compEmph:     26,   // comparison value, emphasis row (was 36)

  // Bars
  barLabel:     10,
  barValue:     10,

  // Small text
  eyebrow:       9,   // slightly larger for projection readability (was 8)
  caption:       8,
  insight:       8,

  // Decorative
  monogram:     54,   // PSL monogram (was 72)
  monogramTeam: 56,   // team monogram (was 84)
};

const TEXT_MARGIN = 0.04;

function textBox(opts: PptxGenJS.TextPropsOptions): PptxGenJS.TextPropsOptions {
  return {
    margin: TEXT_MARGIN,
    breakLine: false,
    fit: "shrink",
    ...opts,
  };
}

// ── HELPERS ──────────────────────────────────────────────────────────────────

const fmt = (n: number | null | undefined): string =>
  n == null ? "—" : new Intl.NumberFormat("en-US").format(n);
const usd = (n: number | null | undefined): string =>
  n == null ? "—" : `$${fmt(n)}`;

function monogram(name: string, kind: "person" | "team"): string {
  const parts = name.trim().split(/\s+/);
  if (kind === "person") {
    const first = parts[0]?.[0] ?? "";
    const last  = parts[parts.length - 1]?.[0] ?? "";
    return (first + last).toUpperCase();
  }
  const sig = parts.filter((w) => w.length > 2).slice(0, 2);
  return sig.map((w) => w[0]).join("").toUpperCase();
}

function addLogo(slide: PptxGenJS.Slide): void {
  if (!LOGO_EXISTS) return;
  const lh = 0.32;
  const lw = lh * 3.6; // ~3.6:1 lockup aspect ratio
  slide.addImage({
    path: LOGO_PATH,
    x: W - MR - lw + 0.05,
    y: H - 0.5,
    w: lw,
    h: lh,
  });
}

function addEyebrow(
  slide: PptxGenJS.Slide,
  text: string,
  x: number, y: number, w: number,
  color = C.scarlet,
): void {
  slide.addText(text.toUpperCase(), textBox({
    x, y, w, h: 0.3,
    fontFace: SANS, fontSize: PT.eyebrow,
    color, bold: true, charSpacing: 3,
    valign: "top", fit: "shrink",
  }));
}

function addRule(
  slide: PptxGenJS.Slide,
  x: number, y: number,
  w = 0.55, color = C.scarlet,
): void {
  slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
    x, y, w, h: 0.018,
    fill: { color },
    line: { color, width: 0 },
  });
}

function bg(slide: PptxGenJS.Slide, fill = C.cream): void {
  slide.background = { fill };
}

// ── SLIDE BUILDERS ───────────────────────────────────────────────────────────

function buildTitleSlide(
  prs: PptxGenJS,
  opts: { eyebrow: string; title: string; subtitle?: string; meta?: string; variant: "primary" | "section" },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  const isSection = opts.variant === "section";
  const cy = H / 2;

  // Top eyebrow
  slide.addText(opts.eyebrow.toUpperCase(), textBox({
    x: 0, y: MT + 0.2,
    w: W, h: 0.35,
    fontFace: SANS, fontSize: PT.eyebrow,
    color: C.mute, bold: true, charSpacing: 3,
    align: "center", valign: "top",
  }));

  // Main title — generous box, fit-shrink for safety on long titles
  slide.addText(opts.title, textBox({
    x: ML, y: cy - 0.85,
    w: CW, h: 1.5,
    fontFace: SERIF,
    fontSize: isSection ? PT.titleSection : PT.titleHero,
    color: isSection ? C.scarlet : C.ink,
    align: "center", valign: "middle",
    wrap: true, fit: "shrink",
  }));

  // Decorative rule
  addRule(slide, W / 2 - 0.5, cy + 0.7, 1.0);

  if (opts.subtitle) {
    slide.addText(opts.subtitle, textBox({
      x: ML + 1.0, y: cy + 0.85,
      w: CW - 2.0, h: 0.9,
      fontFace: SERIF, fontSize: PT.manifestoBody,
      color: C.soft, italic: true,
      align: "center", valign: "top",
      wrap: true, fit: "shrink",
    }));
  }

  if (opts.meta) {
    slide.addText(opts.meta, textBox({
      x: 0, y: H - MB - 0.1,
      w: W, h: 0.3,
      fontFace: SANS, fontSize: PT.affiliation,
      color: C.mute,
      align: "center", valign: "bottom",
    }));
  }
}

function buildManifestoSlide(
  prs: PptxGenJS,
  opts: { eyebrow?: string; title: string; body: string },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  let cy = MT;

  if (opts.eyebrow) {
    addEyebrow(slide, opts.eyebrow, ML, cy, CW);
    cy += 0.4;
  }

  slide.addText(opts.title, textBox({
    x: ML, y: cy,
    w: CW * 0.85, h: 1.4,
    fontFace: SERIF, fontSize: PT.display,
    color: C.ink,
    valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 1.35;

  addRule(slide, ML, cy);
  cy += 0.28;

  slide.addText(opts.body, textBox({
    x: ML, y: cy,
    w: CW * 0.78, h: CH - (cy - MT) - 0.2,
    fontFace: SERIF, fontSize: PT.manifestoBody,
    color: C.soft, italic: true,
    valign: "top", wrap: true, fit: "shrink",
    paraSpaceAfter: 4,
  }));
}

function buildStatGridSlide(
  prs: PptxGenJS,
  opts: { eyebrow?: string; title: string; stats: { value: string; label: string; caption?: string }[] },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  let cy = MT;

  if (opts.eyebrow) {
    addEyebrow(slide, opts.eyebrow, ML, cy, CW);
    cy += 0.38;
  }

  slide.addText(opts.title, textBox({
    x: ML, y: cy,
    w: CW * 0.78, h: 0.7,
    fontFace: SERIF, fontSize: PT.headline,
    color: C.ink, valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 0.7;

  addRule(slide, ML, cy);
  cy += 0.45;

  const statW = CW / 4;
  opts.stats.slice(0, 4).forEach((s, i) => {
    const x = ML + i * statW;

    slide.addText(s.value, textBox({
      x, y: cy,
      w: statW - 0.1, h: 1.0,
      fontFace: SERIF, fontSize: PT.statValue,
      color: C.scarlet, valign: "top", fit: "shrink",
    }));

    slide.addText(s.label.toUpperCase(), textBox({
      x, y: cy + 1.05,
      w: statW - 0.1, h: 0.42,
      fontFace: SANS, fontSize: PT.eyebrow,
      color: C.mute, bold: true, charSpacing: 2,
      valign: "top", wrap: true, fit: "shrink",
    }));

    if (s.caption) {
      slide.addText(s.caption, textBox({
        x, y: cy + 1.5,
        w: statW - 0.15, h: 0.65,
        fontFace: SANS, fontSize: PT.caption,
        color: C.mute, valign: "top", wrap: true, fit: "shrink",
      }));
    }
  });
}

function buildSimpleBarSlide(
  prs: PptxGenJS,
  opts: {
    eyebrow?: string;
    title: string;
    insight?: string;
    bars: { label: string; value: number; display?: string }[];
    unit?: string;
  },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  let cy = MT;

  if (opts.eyebrow) {
    addEyebrow(slide, opts.eyebrow, ML, cy, CW);
    cy += 0.38;
  }

  slide.addText(opts.title, textBox({
    x: ML, y: cy,
    w: CW * 0.8, h: 0.75,
    fontFace: SERIF, fontSize: PT.headline,
    color: C.ink, valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 0.72;

  if (opts.insight) {
    slide.addText(opts.insight, textBox({
      x: ML, y: cy,
      w: CW * 0.7, h: 0.34,
      fontFace: SANS, fontSize: PT.caption,
      color: C.mute, italic: true, valign: "top", wrap: true, fit: "shrink",
    }));
    cy += 0.34;
  }

  addRule(slide, ML, cy);
  cy += 0.28;

  const bars = opts.bars;
  if (bars.length === 0) return;

  const maxVal = Math.max(...bars.map((b) => b.value), 1);
  const LABEL_W = 3.65;
  const VAL_W   = 1.15;
  const TRACK_W = CW - LABEL_W - VAL_W - 0.2;
  const BAR_H   = 0.18;
  const availH  = H - MB - cy - 0.1;
  const rowH    = Math.min(0.52, availH / bars.length);

  bars.forEach((b, i) => {
    const y = cy + i * rowH;
    if (y + rowH > H - MB - 0.4) return;

    slide.addText(b.label, textBox({
      x: ML, y,
      w: LABEL_W, h: rowH,
      fontFace: SANS, fontSize: PT.barLabel,
      color: C.ink, valign: "middle", wrap: true, fit: "shrink",
    }));

    // Track (background)
    slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
      x: ML + LABEL_W,
      y: y + (rowH - BAR_H) / 2,
      w: TRACK_W, h: BAR_H,
      fill: { color: C.line },
      line: { color: C.line, width: 0 },
    });

    // Fill
    const fillW = Math.max(0.04, (b.value / maxVal) * TRACK_W);
    slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
      x: ML + LABEL_W,
      y: y + (rowH - BAR_H) / 2,
      w: fillW, h: BAR_H,
      fill: { color: C.scarlet },
      line: { color: C.scarlet, width: 0 },
    });

    // Value label
    const dv = b.display ?? fmt(b.value);
    const vs = opts.unit ? `${dv} ${opts.unit}` : dv;
    slide.addText(vs, textBox({
      x: ML + LABEL_W + TRACK_W + 0.1, y,
      w: VAL_W, h: rowH,
      fontFace: SANS, fontSize: PT.barValue,
      color: C.scarlet, bold: true, valign: "middle",
    }));
  });
}

function buildCollageSlide(
  prs: PptxGenJS,
  opts: { eyebrow?: string; title: string; tiles: { label: string; sublabel?: string }[] },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  let cy = MT;

  if (opts.eyebrow) {
    addEyebrow(slide, opts.eyebrow, ML, cy, CW);
    cy += 0.38;
  }

  slide.addText(opts.title, textBox({
    x: ML, y: cy,
    w: CW * 0.82, h: 0.62,
    fontFace: SERIF, fontSize: PT.headline,
    color: C.ink, valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 0.6;

  addRule(slide, ML, cy);
  cy += 0.25;

  const COLS     = Math.min(4, Math.ceil(Math.sqrt(opts.tiles.length * 1.2)));
  const tileW    = CW / COLS;
  const availH   = H - cy - MB - 0.1;
  const ROWS     = Math.ceil(opts.tiles.length / COLS);
  const tileH    = Math.min(0.68, availH / ROWS);

  opts.tiles.forEach((t, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x   = ML + col * tileW;
    const y   = cy + row * tileH;
    if (y + tileH > H - MB - 0.35) return;

    const labelSize = t.label.length > 34 ? PT.rosterDense : PT.rosterStd;
    slide.addText(t.label, textBox({
      x, y: y + 0.02,
      w: tileW - 0.16, h: tileH * 0.58,
      fontFace: SERIF, fontSize: labelSize,
      color: C.ink, valign: "bottom", wrap: true, fit: "shrink",
    }));

    if (t.sublabel) {
      slide.addText(t.sublabel, textBox({
        x, y: y + tileH * 0.6,
        w: tileW - 0.16, h: tileH * 0.38,
        fontFace: SANS, fontSize: PT.caption,
        color: C.mute, valign: "top", wrap: true, fit: "shrink",
      }));
    }
  });
}

function buildComparisonSlide(
  prs: PptxGenJS,
  opts: {
    eyebrow?: string;
    title: string;
    priorLabel: string;
    currentLabel: string;
    rows: { label: string; prior: string; current: string; emphasis?: boolean }[];
    caption?: string;
  },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  let cy = MT;

  if (opts.eyebrow) {
    addEyebrow(slide, opts.eyebrow, ML, cy, CW);
    cy += 0.38;
  }

  slide.addText(opts.title, textBox({
    x: ML, y: cy,
    w: CW * 0.75, h: 0.72,
    fontFace: SERIF, fontSize: PT.headline,
    color: C.ink, valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 0.7;

  addRule(slide, ML, cy);
  cy += 0.3;

  // Column x-positions
  const LW = 3.8, NW = 3.0, CurW = CW - LW - NW - 0.15;
  const X1 = ML, X2 = ML + LW + 0.05, X3 = ML + LW + NW + 0.1;

  // Column headers
  slide.addText(opts.priorLabel.toUpperCase(), textBox({
    x: X2, y: cy, w: NW, h: 0.28,
    fontFace: SANS, fontSize: PT.eyebrow,
    color: C.mute, bold: true, charSpacing: 2,
    fit: "shrink",
  }));
  slide.addText(opts.currentLabel.toUpperCase(), textBox({
    x: X3, y: cy, w: CurW, h: 0.28,
    fontFace: SANS, fontSize: PT.eyebrow,
    color: C.scarlet, bold: true, charSpacing: 2,
    fit: "shrink",
  }));
  addRule(slide, X3, cy + 0.26, CurW * 0.5);
  cy += 0.42;

  opts.rows.forEach((r) => {
    const rh = r.emphasis ? 1.1 : 0.78;
    const curSz = r.emphasis ? PT.compEmph : PT.compStd;

    if (r.emphasis) {
      // Left accent bar
      slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
        x: X1, y: cy + 0.12,
        w: 0.04, h: rh - 0.25,
        fill: { color: C.scarlet },
        line: { color: C.scarlet, width: 0 },
      });
      slide.addText(r.label.toUpperCase(), textBox({
        x: X1 + 0.1, y: cy + 0.1,
        w: LW - 0.15, h: rh * 0.85,
        fontFace: SANS, fontSize: PT.eyebrow + 1,
        color: C.ink, bold: true, charSpacing: 2,
        valign: "middle", wrap: true, fit: "shrink",
      }));
    } else {
      slide.addText(r.label.toUpperCase(), textBox({
        x: X1, y: cy + 0.1,
        w: LW, h: rh * 0.85,
        fontFace: SANS, fontSize: PT.eyebrow,
        color: C.mute, charSpacing: 2,
        valign: "middle", wrap: true, fit: "shrink",
      }));
    }

    slide.addText(r.prior, textBox({
      x: X2, y: cy, w: NW, h: rh,
      fontFace: SERIF, fontSize: PT.compStd,
      color: r.emphasis ? C.mute : C.ink,
      valign: "middle", fit: "shrink",
    }));

    slide.addText(r.current, textBox({
      x: X3, y: cy, w: CurW, h: rh,
      fontFace: SERIF, fontSize: curSz,
      color: C.scarlet, bold: r.emphasis,
      valign: "middle", fit: "shrink",
    }));

    cy += rh;
  });

  if (opts.caption) {
    slide.addText(opts.caption, textBox({
      x: ML, y: H - MB - 0.38,
      w: CW * 0.8, h: 0.35,
      fontFace: SANS, fontSize: PT.caption,
      color: C.mute, italic: true,
      valign: "bottom", wrap: true,
    }));
  }
}

function buildPslRecognitionSlide(
  prs: PptxGenJS,
  opts: { award: string; name: string; subtitle?: string; org?: string; quote?: string },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  // Left rail — monogram column (3 of 12)
  const LEFT_W = 2.8;
  const RIGHT_X = ML + LEFT_W + 0.45;
  const RIGHT_W = CW - LEFT_W - 0.45;

  const blockH = CH * 0.86;
  const blockY = MT + (CH - blockH) / 2;

  // Monogram block
  slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
    x: ML, y: blockY, w: LEFT_W, h: blockH,
    fill: { color: C.deep },
    line: { color: C.line, width: 0.5 },
  });
  slide.addText(monogram(opts.name, "person"), textBox({
    x: ML, y: blockY, w: LEFT_W, h: blockH,
    fontFace: SERIF, fontSize: PT.monogram,
    color: C.scarlet,
    align: "center", valign: "middle",
    fit: "shrink",
  }));

  // Right rail
  let cy = MT + CH * 0.07;

  addEyebrow(slide, opts.award, RIGHT_X, cy, RIGHT_W);
  cy += 0.42;

  const pslNameSize = opts.name.length > 18 ? PT.nameMedium : PT.nameLarge;
  slide.addText(opts.name, textBox({
    x: RIGHT_X, y: cy, w: RIGHT_W, h: 0.88,
    fontFace: SERIF, fontSize: pslNameSize,
    color: C.ink, valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 0.84;

  const role = [opts.subtitle, opts.org].filter(Boolean).join(" · ");
  if (role) {
    slide.addText(role, textBox({
      x: RIGHT_X, y: cy, w: RIGHT_W, h: 0.38,
      fontFace: SANS, fontSize: PT.affiliation,
      color: C.mute, valign: "top", wrap: true, fit: "shrink",
    }));
    cy += 0.38;
  }

  addRule(slide, RIGHT_X, cy, 0.5);
  cy += 0.32;

  if (opts.quote) {
    slide.addText(`“${opts.quote}”`, textBox({
      x: RIGHT_X, y: cy,
      w: RIGHT_W, h: CH - (cy - MT) - 0.1,
      fontFace: SERIF, fontSize: PT.quotePsl,
      color: C.ink, italic: true,
      valign: "top", wrap: true, fit: "shrink",
      breakLine: false,
    }));
  }
}

function buildGrantRecognitionSlide(
  prs: PptxGenJS,
  opts: {
    award: string;
    name: string;
    affiliation?: string;
    leads: string[];
    sponsors: string[];
    members: string[];
    quote?: string;
  },
): void {
  const slide = prs.addSlide();
  bg(slide);
  addLogo(slide);

  // Left rail — monogram column (4 of 12)
  const LEFT_W = 3.4;
  const RIGHT_X = ML + LEFT_W + 0.5;
  const RIGHT_W = CW - LEFT_W - 0.5;

  const blockH = CH * 0.86;
  const blockY = MT + (CH - blockH) / 2;

  slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
    x: ML, y: blockY, w: LEFT_W, h: blockH,
    fill: { color: C.deep },
    line: { color: C.line, width: 0.5 },
  });
  slide.addText(monogram(opts.name, "team"), textBox({
    x: ML, y: blockY, w: LEFT_W, h: blockH,
    fontFace: SERIF, fontSize: PT.monogramTeam,
    color: C.scarlet,
    align: "center", valign: "middle",
    fit: "shrink",
  }));

  // Right rail
  let cy = MT + CH * 0.04;

  addEyebrow(slide, opts.award, RIGHT_X, cy, RIGHT_W);
  cy += 0.38;

  const nameSz = opts.name.length > 38 ? PT.nameSmall
    : opts.name.length > 22 ? PT.nameMedium
    : PT.nameLarge;

  slide.addText(opts.name, textBox({
    x: RIGHT_X, y: cy, w: RIGHT_W, h: 0.95,
    fontFace: SERIF, fontSize: nameSz,
    color: C.ink, valign: "top", wrap: true, fit: "shrink",
  }));
  cy += 0.9;

  if (opts.affiliation) {
    slide.addText(opts.affiliation, textBox({
      x: RIGHT_X, y: cy, w: RIGHT_W, h: 0.4,
      fontFace: SANS, fontSize: PT.affiliation,
      color: C.soft, valign: "top", wrap: true, fit: "shrink",
    }));
    cy += 0.38;
  }

  addRule(slide, RIGHT_X, cy, 0.5);
  cy += 0.28;

  // Roster blocks
  const blocks: { label: string; names: string[] }[] = [];
  const uniq = (a: string[]) => [...new Set(a.map((s) => s.trim()).filter(Boolean))];

  const leads   = uniq(opts.leads);
  const sponsors = uniq(opts.sponsors);
  const members  = uniq(opts.members);

  if (leads.length === 1) blocks.push({ label: "Lead", names: leads });
  else if (leads.length > 1) blocks.push({ label: "Leads", names: leads });
  if (sponsors.length) blocks.push({ label: sponsors.length > 1 ? "Faculty / Staff Sponsors" : "Faculty / Staff Sponsor", names: sponsors });
  if (members.length) blocks.push({ label: members.length > 1 ? "Team Members" : "Team Member", names: members });

  const totalNames = blocks.reduce((s, b) => s + b.names.length, 0);
  const isDense = totalNames > 4 || blocks.length >= 3;
  const nameSzRoster = isDense ? PT.rosterDense : PT.rosterStd;
  const rosterColW = RIGHT_W / Math.max(blocks.length, 1);

  // Reserve height for quote at bottom
  const QUOTE_H = opts.quote ? 1.0 : 0;
  const rosterMaxH = CH - (cy - MT) - QUOTE_H - 0.1;

  blocks.forEach((b, bi) => {
    const bx = RIGHT_X + bi * rosterColW;
    let by = cy;

    const headerLabel = rosterColW < 2.75 && b.label.startsWith("Faculty")
      ? (b.names.length > 1 ? "Sponsors" : "Sponsor")
      : b.label;

    slide.addText(headerLabel.toUpperCase(), textBox({
      x: bx, y: by,
      w: rosterColW - 0.1, h: 0.28,
      fontFace: SANS, fontSize: PT.eyebrow,
      color: C.scarlet, bold: true, charSpacing: 2,
      valign: "top", fit: "shrink",
    }));
    by += 0.3;

    const nameRowH = isDense ? 0.28 : 0.38;
    b.names.forEach((n) => {
      if (by - cy > rosterMaxH - 0.3) return;
      slide.addText(n, textBox({
        x: bx, y: by,
        w: rosterColW - 0.1, h: nameRowH,
        fontFace: SERIF, fontSize: nameSzRoster,
        color: C.ink, valign: "top", wrap: true, fit: "shrink",
      }));
      by += nameRowH;
    });
  });

  // Inline quote — anchored near bottom
  if (opts.quote) {
    const qy = H - MB - QUOTE_H - 0.15;
    // Left border accent
    slide.addShape("rect" as PptxGenJS.SHAPE_NAME, {
      x: RIGHT_X, y: qy + 0.05,
      w: 0.04, h: QUOTE_H - 0.2,
      fill: { color: C.scarlet },
      line: { color: C.scarlet, width: 0 },
    });
    slide.addText(`“${opts.quote}”`, textBox({
      x: RIGHT_X + 0.12, y: qy,
      w: RIGHT_W - 0.15, h: QUOTE_H,
      fontFace: SERIF, fontSize: PT.quoteTeam,
      color: C.mute, italic: true,
      valign: "top", wrap: true, fit: "shrink",
      breakLine: false,
    }));
  }
}

// ── QUESTION ID → LABEL ──────────────────────────────────────────────────────

function prettyQ(id: string): string {
  const m: Record<string, string> = {
    Q2: "Knowing what peer support is",
    Q3: "Recognizing distress in others",
    Q4: "Setting healthy boundaries",
    Q5: "Self-care while supporting others",
    Q6: "Referring colleagues to resources",
    Q7: "Holding confidentiality",
    Q8: "Following up after a conversation",
    Q9: "Asking open questions",
    Q10: "Sitting with silence",
    Q11: "Reflecting feelings back",
    Q12: "Validating emotions",
    Q13: "Recognizing limits of peer support",
    Q14: "Knowing when to escalate",
    Q16_1: "Comfort: starting a check-in",
    Q16_2: "Comfort: active listening",
    Q16_3: "Comfort: silence in conversation",
    Q16_4: "Comfort: emotional topics",
    Q16_5: "Comfort: referring resources",
    Q16_6: "Comfort: following up",
    Q16_7: "Comfort: setting boundaries",
    Q16_8: "Comfort: practicing self-care",
  };
  return m[id] ?? id;
}

// ── MAIN ─────────────────────────────────────────────────────────────────────

async function main() {
  const prs = new PptxGenJS();
  prs.layout = "LAYOUT_16x9";
  prs.title   = "ScarletWell Celebration";
  prs.subject = "ScarletWell Celebration 2025–2026";
  prs.company = "Rutgers–New Brunswick";

  const meta = sConfig.eventMeta;
  let count  = 0;
  const add  = () => count++;

  // ── OPENING ───────────────────────────────────────────────────────────────

  buildTitleSlide(prs, {
    eyebrow: meta.academicYear,
    title: "ScarletWell Celebration",
    subtitle: "A year of community wellness, peer support, and student-led care.",
    meta: `${meta.eventDate} · ${meta.venue}`,
    variant: "primary",
  }); add();

  buildManifestoSlide(prs, {
    eyebrow: "Welcome",
    title: "Thank you for being here tonight.",
    body: "Tonight we honor the people, programs, and partnerships that made ScarletWell's work possible this year — from peer support leaders to grant teams, faculty and staff to students.",
  }); add();

  // ── PART I — PSL ──────────────────────────────────────────────────────────

  buildManifestoSlide(prs, {
    eyebrow: "Part I",
    title: "Peer Support Leaders",
    body: "A second cohort of faculty and staff trained to hold space, listen with intention, and care for colleagues across the university.",
  }); add();

  const completionPct =
    pslSummary.activeCohort > 0
      ? Math.round((pslSummary.completedPostTest / pslSummary.activeCohort) * 100)
      : null;

  buildStatGridSlide(prs, {
    eyebrow: pslSummary.cohortName,
    title: "The cohort, in numbers.",
    stats: [
      { value: fmt(pslSummary.activeCohort), label: "Active Cohort" },
      {
        value: fmt(pslSummary.completedPostTest),
        label: "Completed Post-Test",
        caption: completionPct != null ? `${completionPct}% of active cohort` : undefined,
      },
      { value: fmt(pslSummary.completedReflectionInterviews), label: "Reflection Interviews" },
      { value: `${pslSummary.monthsOfPractice}`, label: "Months of Practice" },
    ],
  }); add();

  if (pslCompetency.length > 0 && pslSummary.avgCohortPostScore != null) {
    buildSimpleBarSlide(prs, {
      eyebrow: "Competency growth",
      title: "Where peer support leaders feel most confident.",
      insight: `Cohort average post-test score: ${pslSummary.avgCohortPostScore.toFixed(2)} of 5.`,
      bars: pslCompetency.slice(0, 5).map((c) => ({
        label: prettyQ(c.questionId),
        value: c.avg,
        display: c.avg.toFixed(2),
      })),
    }); add();
  }

  if (pslThemes.length > 0) {
    buildSimpleBarSlide(prs, {
      eyebrow: "What the cohort named",
      title: "Themes from the year-end reflection interviews.",
      insight: `Drawn from ${pslSummary.completedReflectionInterviews} reflection conversations.`,
      bars: pslThemes.slice(0, 7).map((t) => ({ label: t.theme, value: t.count })),
      unit: "mentions",
    }); add();
  }

  buildCollageSlide(prs, {
    eyebrow: "The 2025–2026 cohort",
    title: "Twenty-two colleagues. One year of practice.",
    tiles: pslParticipants.map((p) => ({
      label: p.fullName,
      sublabel: (p.department ?? "").split("/")[0].trim(),
    })),
  }); add();

  for (const p of pslParticipants) {
    const award = recLabels.psl[p.id] ?? "Peer Support Leader";
    buildPslRecognitionSlide(prs, {
      award,
      name: p.fullName,
      subtitle: p.jobTitle || undefined,
      org: (p.department ?? "").split("/")[0].trim() || undefined,
      quote: p.quote || undefined,
    }); add();
  }

  // ── PART II — GRANTS ──────────────────────────────────────────────────────

  buildManifestoSlide(prs, {
    eyebrow: "Part II",
    title: "ScarletWell Grants",
    body: "Seventeen funded programs this year — student-led Connection Grants and faculty/staff-led Wellness at Work grants — built around community, connection, and wellbeing across the university.",
  }); add();

  buildStatGridSlide(prs, {
    eyebrow: "2025–2026 grants",
    title: "The grants ecosystem this year.",
    stats: [
      {
        value: fmt(grantsEcosystem.totalGrants),
        label: "Grants Awarded",
        caption: `${grantsEcosystem.woWGrants} Wellness at Work · ${grantsEcosystem.cgGrants} Connection`,
      },
      { value: fmt(grantsEcosystem.totalActivities), label: "Sessions Hosted" },
      {
        value: fmt(grantsEcosystem.totalParticipants),
        label: "Participants Reached",
        caption: "Duplicated session attendance",
      },
      { value: usd(grantsEcosystem.totalBudget), label: "Total Awarded" },
    ],
  }); add();

  const comp = grantsComparison;
  buildComparisonSlide(prs, {
    eyebrow: "A year of growth",
    title: "ScarletWell grants, year over year.",
    priorLabel: "2024–2025",
    currentLabel: "2025–2026",
    rows: [
      { label: "Grants awarded",      prior: fmt(comp.prior.grants),      current: fmt(comp.current.grants) },
      { label: "Sessions hosted",     prior: fmt(comp.prior.activities),  current: fmt(comp.current.activities) },
      { label: "Participants reached",prior: fmt(comp.prior.participants), current: fmt(comp.current.participants), emphasis: true },
      { label: "Total awarded",       prior: usd(comp.prior.totalBudget), current: usd(comp.current.totalBudget) },
    ],
    caption: "Reach figures use duplicated session attendance. Budget totals reflect awarded amounts.",
  }); add();

  const wowProjects = grantsProjects
    .filter((p) => p.family === "WOW")
    .sort((a, b) => a.displayName.localeCompare(b.displayName, "en", { sensitivity: "base" }));

  buildSimpleBarSlide(prs, {
    eyebrow: "Wellness at Work · 2025–2026",
    title: "Programs reaching faculty and staff across the university.",
    bars: wowProjects.map((p) => ({ label: p.displayName, value: p.reach ?? 0 })),
    unit: "people",
  }); add();

  const cgProjects = grantsProjects
    .filter((p) => p.family === "CG")
    .sort((a, b) => a.displayName.localeCompare(b.displayName, "en", { sensitivity: "base" }));

  buildSimpleBarSlide(prs, {
    eyebrow: "Connection Grants · 2025–2026",
    title: "Student-led programs building community on campus.",
    bars: cgProjects.map((p) => ({ label: p.displayName, value: p.reach ?? 0 })),
    unit: "people",
  }); add();

  for (const proj of grantsProjects) {
    const award = recLabels.grants[proj.id] ?? proj.familyLabel;
    buildGrantRecognitionSlide(prs, {
      award,
      name: proj.displayName,
      affiliation: proj.leadAffiliation || undefined,
      leads:    proj.leads    ?? [],
      sponsors: proj.sponsors ?? [],
      members:  proj.members  ?? [],
      quote: proj.quote || undefined,
    }); add();
  }

  buildCollageSlide(prs, {
    eyebrow: "A year of programs",
    title: "Every grant team, 2025–2026.",
    tiles: grantsProjects.map((p) => ({ label: p.displayName, sublabel: p.familyLabel })),
  }); add();

  // ── CLOSING ───────────────────────────────────────────────────────────────

  buildManifestoSlide(prs, {
    eyebrow: "With gratitude",
    title: "To everyone who showed up this year.",
    body: "Faculty, staff, students, partners, and the wider Rutgers community — thank you for the care you give to one another.",
  }); add();

  buildTitleSlide(prs, {
    eyebrow: meta.eventDate,
    title: "ScarletWell",
    subtitle: `${meta.venue} · ${meta.academicYear}`,
    variant: "section",
  }); add();

  // ── WRITE FILE ────────────────────────────────────────────────────────────

  const outDir  = path.join(ROOT, "exports");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "scarletwell-celebration-2026.pptx");

  await prs.writeFile({ fileName: outPath });

  const sizeKb = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`✓ ${count} slides → ${outPath} (${sizeKb} KB)`);
  if (!LOGO_EXISTS) console.warn("⚠  logo not found — slides exported without logo corner");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
