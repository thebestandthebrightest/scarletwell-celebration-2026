import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { writeJson } from "./lib/csv";

const ROOT = path.resolve(__dirname, "..");
const GRANT_DIR = path.join(ROOT, "assets", "photos", "2025-2026 Grant Flyers and Images");
const PSL_DIR = path.join(ROOT, "assets", "photos", "PSL 2025_2026");
const OUT_DIR = path.join(ROOT, "public", "generated", "slideshow");
const QR_SOURCE = path.join(ROOT, "assets", "qr-code", "SW-website-QR-code.png");
const QR_OUT = path.join(ROOT, "public", "qr", "scarletwell-website-qr.png");
const PROJECTS_PATH = path.join(ROOT, "data", "generated", "grants-projects.json");

type Project = { id: string; displayName: string };
type Kind = "photo" | "flyer";
type Candidate = {
  source: string;
  kind: Kind;
  teamId: string | null;
  teamLabel: string | null;
  score: number;
};

type Asset = {
  src: string;
  kind: Kind;
  teamId?: string | null;
  teamLabel?: string | null;
};

const teamRules: { teamId: string; label: string; patterns: RegExp[] }[] = [
  {
    teamId: "2025-2026-WOW-advancing-renewal-wellness-and-healing-through-the-arts",
    label: "Advancing Renewal",
    patterns: [/advancing renewal/i, /ran clay/i],
  },
  {
    teamId: "2025-2026-CG-ru-beautiful-a-beloved-night-for-women",
    label: "Beloved: A Night for Women",
    patterns: [/beloved/i, /be the light/i],
  },
  {
    teamId: "2025-2026-CG-calisthenics-for-community-the-mindfulness-of-movement",
    label: "Calisthenics for Community",
    patterns: [/dynamic duos/i, /push-up/i, /calisthenics/i],
  },
  {
    teamId: "2025-2026-CG-clams-crops-and-calm-cultivating-community-though-a-coastal-garden",
    label: "Clams, Crops, and Calm",
    patterns: [/clams crops calm/i, /garden planning wellness/i, /seed germination/i, /sip and sprout/i],
  },
  {
    teamId: "2025-2026-WOW-embodied-wellness-through-polestar-pilates",
    label: "Embodied Wellness through Polestar Pilates",
    patterns: [/pilates/i],
  },
  {
    teamId: "2025-2026-CG-introducing-resinate-resin-jewelry-making-as-storytelling-self-expression-and-everyday-emp",
    label: "Resinate",
    patterns: [/resinate/i],
  },
  {
    teamId: "2025-2026-WOW-limitless-wellness-at-rutgers-where-community-meets-connection",
    label: "Limitless Wellness at Rutgers",
    patterns: [/limitless wellness/i, /master- wellness week/i],
  },
  {
    teamId: "2025-2026-WOW-look-at-you-grow-wellness-blooms-where-you-water-it",
    label: "Look at You GROW",
    patterns: [/look at you grow/i],
  },
  {
    teamId: "2025-2026-WOW-meet-your-stretch-goals-creating-physical-and-mental-flexibility",
    label: "Meet Your Stretch Goals",
    patterns: [/stretch goals/i],
  },
  {
    teamId: "2025-2026-CG-move-with-meaning-a-wellness-experience-focused-on-mindful-movement-presence-and-emotional",
    label: "Move with Meaning",
    patterns: [/move with meaning/i],
  },
  {
    teamId: "2025-2026-WOW-nourish-to-flourish",
    label: "Nourish to Flourish",
    patterns: [/nurses'? retreat/i, /theater guild/i, /movie night/i, /engagement calendar/i],
  },
  {
    teamId: "2025-2026-WOW-paw-sitive-connections-fostering-wellbeing-though-pets",
    label: "Paw-sitive Connections",
    patterns: [/pawsitive/i, /paw-sitive/i, /puppy wellness/i, /puppy yoga/i, /donation shelter/i, /^paws/i],
  },
  {
    teamId: "2025-2026-CG-planting-a-healthy-mindset",
    label: "Planting a Healthy Mindset",
    patterns: [/planting a healthy mindset/i],
  },
  {
    teamId: "2025-2026-WOW-rooted-in-wellness-growing-health-and-community-though-agriculture-based-experiences",
    label: "Rooted in Wellness",
    patterns: [/rooted in wellness/i],
  },
  {
    teamId: "2025-2026-CG-trail-doodles-incorporating",
    label: "Trail Doodles",
    patterns: [/trail doodles/i, /october hike/i],
  },
  {
    teamId: "2025-2026-WOW-wellness-sensory-garden-cultivating-community-health-and-harmony",
    label: "Wellness Sensory Garden",
    patterns: [/wellness sensory garden/i],
  },
  {
    teamId: "2025-2026-CG-wellness-through-clay",
    label: "Wellness Through Clay",
    patterns: [/wellnessthroughclay/i, /wellness through clay/i],
  },
];

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(QR_OUT), { recursive: true });
  if (fs.existsSync(QR_SOURCE)) fs.copyFileSync(QR_SOURCE, QR_OUT);

  const projects = JSON.parse(fs.readFileSync(PROJECTS_PATH, "utf8")) as Project[];
  const knownProjectIds = new Set(projects.map((project) => project.id));
  const candidates = [
    ...scanDir(GRANT_DIR, false),
    ...scanDir(PSL_DIR, true),
  ].filter((asset) => !asset.teamId || asset.teamId === "psl" || knownProjectIds.has(asset.teamId));

  const pslCandidates = candidates
    .filter((asset) => asset.teamId === "psl")
    .sort(assetSort)
    .slice(0, 6);

  const grants: Record<string, Asset[]> = {};
  const unmatched: string[] = [];

  for (const project of projects) {
    const teamCandidates = candidates
      .filter((asset) => asset.teamId === project.id)
      .sort(assetSort);
    const selected = selectTeamAssets(teamCandidates);
    if (selected.length) grants[project.id] = selected.map(materializeAsset);
  }

  for (const asset of candidates) {
    if (!asset.teamId) {
      unmatched.push(path.relative(ROOT, asset.source));
    }
  }

  const psl = pslCandidates.map(materializeAsset);
  const announcement =
    candidates.find((asset) => /peer support.*flyer|psl.*flyer|training/i.test(path.basename(asset.source)))
      ? materializeAsset(candidates.find((asset) => /peer support.*flyer|psl.*flyer|training/i.test(path.basename(asset.source)))!)
      : null;

  writeJson(path.join(ROOT, "data", "generated", "slideshow-assets.json"), {
    generatedAt: new Date().toISOString(),
    psl,
    grants,
    announcement,
    unmatched,
  });
}

function scanDir(dir: string, isPslDir: boolean): Candidate[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => !name.startsWith("."))
    .map((name) => path.join(dir, name))
    .filter((source) => fs.statSync(source).isFile())
    .map((source) => toCandidate(source, isPslDir))
    .filter((candidate): candidate is Candidate => !!candidate);
}

function toCandidate(source: string, isPslDir: boolean): Candidate | null {
  const ext = path.extname(source).toLowerCase();
  if ([".mp4", ".mov", ".avi"].includes(ext)) return null;
  if (![".jpg", ".jpeg", ".png", ".heic", ".pdf"].includes(ext)) return null;

  const base = path.basename(source);
  const kind: Kind = ext === ".pdf" || /flyer|calendar|program|night|week|class|hike|sprout|movie|goals|retreat|swap|donation|charm|germination|yoga/i.test(base)
    ? "flyer"
    : "photo";
  const pslLike = isPslDir || /peer support leader|scarletwell peer support program/i.test(base);
  if (pslLike) {
    return {
      source,
      kind: "photo",
      teamId: "psl",
      teamLabel: "Peer Support Leaders",
      score: scoreFilename(base, "photo"),
    };
  }

  const rule = teamRules.find((candidate) =>
    candidate.patterns.some((pattern) => pattern.test(base))
  );
  return {
    source,
    kind,
    teamId: rule?.teamId ?? null,
    teamLabel: rule?.label ?? null,
    score: scoreFilename(base, kind),
  };
}

function selectTeamAssets(candidates: Candidate[]): Candidate[] {
  const deduped = dedupeVisualSiblings(candidates);
  const flyers = deduped.filter((asset) => asset.kind === "flyer");
  const photos = deduped.filter((asset) => asset.kind === "photo");
  if (flyers.length && photos.length) return [flyers[0], ...photos.slice(0, 3)];
  if (flyers.length) return flyers.slice(0, 1);
  if (photos.length === 1) return photos;
  if (photos.length === 2) return photos;
  return photos.slice(0, 6);
}

function materializeAsset(candidate: Candidate): Asset {
  const slug = slugify(
    [
      candidate.teamLabel ?? "asset",
      candidate.kind,
      path.basename(candidate.source, path.extname(candidate.source)),
    ].join(" ")
  ).slice(0, 110);
  const outName = `${slug}.${candidate.kind === "flyer" ? "png" : "jpg"}`;
  const outPath = path.join(OUT_DIR, outName);
  convert(candidate.source, outPath, candidate.kind);
  if (candidate.kind === "flyer" || /creations/i.test(candidate.source)) {
    trimWhitePadding(outPath);
  }
  return {
    src: `/generated/slideshow/${outName}`,
    kind: candidate.kind,
    teamId: candidate.teamId,
    teamLabel: candidate.teamLabel,
  };
}

function convert(source: string, outPath: string, kind: Kind) {
  const ext = path.extname(source).toLowerCase();
  if (ext === ".pdf") {
    const tmpDir = fs.mkdtempSync(path.join(OUT_DIR, "pdf-"));
    execFileSync("qlmanage", ["-t", "-s", "1800", "-o", tmpDir, source], {
      stdio: "ignore",
    });
    const generated = fs
      .readdirSync(tmpDir)
      .find((name) => name.toLowerCase().endsWith(".png"));
    if (!generated) throw new Error(`Could not create PDF thumbnail for ${source}`);
    fs.copyFileSync(path.join(tmpDir, generated), outPath);
    fs.rmSync(tmpDir, { recursive: true, force: true });
    return;
  }

  if (kind === "flyer" && ext === ".png") {
    execFileSync("sips", ["-Z", "1800", source, "--out", outPath], {
      stdio: "ignore",
    });
    return;
  }

  execFileSync("sips", ["-Z", "2200", "-s", "format", kind === "flyer" ? "png" : "jpeg", source, "--out", outPath], {
    stdio: "ignore",
  });
}

function trimWhitePadding(imagePath: string) {
  const script = `
from PIL import Image, ImageChops
import sys
p = sys.argv[1]
img = Image.open(p).convert("RGBA")
bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
diff = ImageChops.difference(img, bg)
alpha = diff.convert("L").point(lambda x: 255 if x > 18 else 0)
bbox = alpha.getbbox()
if not bbox:
    sys.exit(0)
left, top, right, bottom = bbox
pad = 18
left = max(0, left - pad)
top = max(0, top - pad)
right = min(img.width, right + pad)
bottom = min(img.height, bottom + pad)
if (right - left) < img.width * 0.98 or (bottom - top) < img.height * 0.98:
    img.crop((left, top, right, bottom)).save(p)
`;
  try {
    execFileSync("python3", ["-c", script, imagePath], { stdio: "ignore" });
  } catch {
    // Pillow is available in the Codex workspace; if not, keep the source image.
  }
}

function assetSort(a: Candidate, b: Candidate): number {
  if (a.kind !== b.kind) return a.kind === "flyer" ? -1 : 1;
  return b.score - a.score || extensionRank(b.source) - extensionRank(a.source) || a.source.localeCompare(b.source);
}

function scoreFilename(name: string, kind: Kind): number {
  let score = kind === "flyer" ? 50 : 40;
  if (/group|team|cohort|program/i.test(name)) score += 20;
  if (/\b(1|2|3)\b/.test(name)) score += 10;
  if (/\b(5|6|7)\b/.test(name)) score -= 5;
  if (/calendar|master|general/i.test(name)) score -= 15;
  if (/thumbnail|copy/i.test(name)) score -= 20;
  return score;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function dedupeVisualSiblings(candidates: Candidate[]): Candidate[] {
  const seen = new Set<string>();
  const out: Candidate[] = [];
  for (const candidate of candidates) {
    const key = path
      .basename(candidate.source, path.extname(candidate.source))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(candidate);
  }
  return out;
}

function extensionRank(source: string): number {
  const ext = path.extname(source).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return 3;
  if (ext === ".png") return 2;
  if (ext === ".heic") return 1;
  return 0;
}

main();
