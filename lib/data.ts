// Server-only data loader: merges /data/generated with /data/manual overrides.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import type {
  CompetencyAverage,
  GrantRecipientQuote,
  GrantProject,
  GrantsComparison,
  GrantsEcosystem,
  ManualOverrides,
  PslParticipant,
  PslSummary,
  Quote,
  SlideshowAssets,
  SlideshowConfig,
  ThemeFrequency,
} from "./types";

const ROOT = path.resolve(process.cwd());
const GEN = path.join(ROOT, "data", "generated");
const MAN = path.join(ROOT, "data", "manual");

function readJson<T>(p: string): T {
  return JSON.parse(fs.readFileSync(p, "utf8")) as T;
}

export function loadAll() {
  const pslSummary = readJson<PslSummary>(path.join(GEN, "psl-summary.json"));
  const pslParticipants = readJson<PslParticipant[]>(
    path.join(GEN, "psl-participants.json")
  );
  const pslCompetency = readJson<CompetencyAverage[]>(
    path.join(GEN, "psl-competency-averages.json")
  );
  const pslThemes = readJson<ThemeFrequency[]>(path.join(GEN, "psl-themes.json"));
  const pslQuotes = readJson<Quote[]>(path.join(GEN, "psl-quotes.json"));

  const grantsProjects = readJson<GrantProject[]>(
    path.join(GEN, "grants-projects.json")
  );
  const grantsEcosystem = readJson<GrantsEcosystem>(
    path.join(GEN, "grants-ecosystem.json")
  );
  const grantsComparison = readJson<GrantsComparison>(
    path.join(GEN, "grants-comparison.json")
  );
  const grantsQuotes = readJson<Quote[]>(path.join(GEN, "grants-quotes.json"));
  const assetsPath = path.join(GEN, "slideshow-assets.json");
  const assets = fs.existsSync(assetsPath)
    ? readJson<SlideshowAssets>(assetsPath)
    : {
        generatedAt: "",
        psl: [],
        grants: {},
        announcement: null,
        unmatched: [],
      };

  const config = readJson<SlideshowConfig>(
    path.join(MAN, "slideshow-config.json")
  );
  const manual: ManualOverrides = {
    photoMap: readJson(path.join(MAN, "photo-map.json")),
    recognitionLabels: readJson(path.join(MAN, "recognition-labels.json")),
    quoteOverrides: readJson(path.join(MAN, "quote-overrides.json")),
    grantRecipientQuotes: readJson<Record<string, GrantRecipientQuote>>(
      path.join(MAN, "grant-recipient-quotes.json")
    ),
  };

  return {
    psl: {
      summary: pslSummary,
      participants: pslParticipants,
      competency: pslCompetency,
      themes: pslThemes,
      quotes: pslQuotes,
    },
    grants: {
      projects: grantsProjects,
      ecosystem: grantsEcosystem,
      comparison: grantsComparison,
      quotes: grantsQuotes,
    },
    assets,
    config,
    manual,
  };
}

export type AppData = ReturnType<typeof loadAll>;
