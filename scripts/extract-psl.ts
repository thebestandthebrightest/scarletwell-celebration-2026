/**
 * Extracts and normalizes PSL data from the psl-dashboard project.
 * Reads raw CSVs from /Users/vivian/Code/psl-dashboard/public/data/
 * and emits normalized JSON for the celebration presentation.
 *
 * Focus: cohort KPIs (size, post-test completion, competency growth, themes).
 * Attendance month-by-month and "peer encounters" are intentionally not
 * surfaced — those metrics are scope-ambiguous for ambient celebration display.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import Papa from "papaparse";
import { readCsv, toBool, toNum, writeJson } from "./lib/csv";

const PSL_DIR = "/Users/vivian/Code/psl-dashboard/public/data";
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "data", "generated");

// Primary qualitative source for this presentation. The project keeps its
// own copy under /data so it can be edited or versioned without touching
// the upstream PSL Dashboard.
const PSL_QUAL_LOCAL = path.join(ROOT, "data", "psl_qualitative_text_clean.csv");
const PSL_REGISTRY_ZIP = path.join(
  ROOT,
  "data",
  "registry",
  "Peer+Support+Leader+Registry_May+28,+2026_10.06.zip"
);

// Known post-test ID aliases — see psl-dashboard/lib/transforms.ts:47
const POST_TEST_ID_ALIASES: Record<string, string> = {
  "PSL-036": "PSL-016",
  "PSL-011": "PSL-010",
  "PSL-028": "PSL-027",
};

const WRAPUP_NAME_ALIASES: Record<string, string> = {
  stephanie_elliot: "stephanie_elliott",
};

// Display-name overrides to clean up stray middle initials / capitalization in
// the source master CSV. Source field stays canonical — these are only display.
const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  "PSL-010": "Eileen Hallman",
};

function toNameKey(name: string): string {
  const key = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return WRAPUP_NAME_ALIASES[key] ?? key;
}

type MasterRow = {
  participant_id: string;
  full_name: string;
  first_name: string;
  last_name: string;
  emails: string;
  department_unit: string;
  job_title: string;
  registered: string;
  attended_first_or_monthly_training_proxy: string;
  completed_post_test: string;
  retained_from_attendance_to_post: string;
  monthly_meetings_attended: string;
  encounters_reported: string;
  avg_post_score: string;
  dashboard_status: string;
};

type AttendanceRow = {
  participant_id: string;
  month: string;
  attended: string;
};

type CompetencyRow = {
  participant_id: string;
  question_id: string;
  numeric_score: string;
};

type QualitativeRow = {
  participant_id: string;
  full_name: string;
  email: string;
  source: string;
  field: string;
  response: string;
};

type WrapupRow = {
  participant_name: string;
  clean_name: string;
  role_experience_clean: string;
  impact_example_clean: string;
  recommendations_clean: string;
  representative_quote: string;
  theme_tags: string;
  primary_theme: string;
};

type ThemeMentionRow = {
  participant_clean_name: string;
  theme: string;
};

type RegistryQuote = {
  attribution: string;
  quote: string;
  teamName: string;
  context: null;
  source: "Peer Support Leader celebration export";
};

function main() {
  const master = readCsv<MasterRow>(`${PSL_DIR}/psl_participant_master_clean.csv`);
  const attendance = readCsv<AttendanceRow>(`${PSL_DIR}/psl_attendance_long_clean.csv`);
  const competency = readCsv<CompetencyRow>(`${PSL_DIR}/psl_competency_long_clean.csv`);
  // Use the project-local qualitative CSV — it carries the new wrapup_rewarding /
  // wrapup_impact fields which the upstream dashboard didn't surface in this shape.
  const qual = readCsv<QualitativeRow>(PSL_QUAL_LOCAL);
  const wrapup = readCsv<WrapupRow>(`${PSL_DIR}/psl_wrapup_interviews_clean.csv`);

  const registryQuotes = readPslRegistryQuotes();
  const registryByName = new Map(
    registryQuotes.map((quote) => [toNameKey(quote.attribution), quote.quote])
  );
  // Theme mentions exist but is loaded with BOM in source — wrap defensively
  let themeMentions: ThemeMentionRow[] = [];
  try {
    themeMentions = readCsv<ThemeMentionRow>(
      `${PSL_DIR}/psl_wrapup_theme_mentions_clean.csv`
    );
  } catch {
    /* optional */
  }

  // Index wrap-ups by clean_name
  const wrapupByKey = new Map<string, WrapupRow>();
  for (const w of wrapup) {
    if (!w.clean_name) continue;
    wrapupByKey.set(w.clean_name.trim(), w);
  }

  // Index attendance per participant
  const attendByPid = new Map<string, Record<string, boolean>>();
  for (const a of attendance) {
    if (!a.participant_id) continue;
    const rec = attendByPid.get(a.participant_id) ?? {};
    rec[a.month] = toBool(a.attended);
    attendByPid.set(a.participant_id, rec);
  }

  // Index competency per participant with alias resolution
  const compByPid = new Map<string, Record<string, number>>();
  for (const c of competency) {
    if (!c.participant_id) continue;
    const canonical = POST_TEST_ID_ALIASES[c.participant_id] ?? c.participant_id;
    const rec = compByPid.get(canonical) ?? {};
    const n = toNum(c.numeric_score);
    if (n != null) rec[c.question_id] = n;
    compByPid.set(canonical, rec);
  }

  // Index qualitative responses by participant. The CSV uses two ID schemes:
  //   - PSL-NNN for survey responses
  //   - INT-{firstname_lastname truncated} for wrap-up interview rows
  // We also key by name so we can pull both into one record per person.
  const qualByPid = new Map<string, Record<string, string>>();
  const qualByName = new Map<string, Record<string, string>>();
  for (const q of qual) {
    if (!q.response || !q.response.trim()) continue;
    const key = `${q.field}`;
    if (q.participant_id) {
      const pid = POST_TEST_ID_ALIASES[q.participant_id] ?? q.participant_id;
      const rec = qualByPid.get(pid) ?? {};
      if (!rec[key]) rec[key] = q.response.trim();
      qualByPid.set(pid, rec);
    }
    if (q.full_name) {
      const nameKey = toNameKey(q.full_name);
      const rec = qualByName.get(nameKey) ?? {};
      if (!rec[key]) rec[key] = q.response.trim();
      qualByName.set(nameKey, rec);
    }
  }

  // Active cohort only, alphabetized by displayName
  const participants = master
    .filter((m) => toBool(m.attended_first_or_monthly_training_proxy))
    .map((m) => {
      const pid = m.participant_id;
      const displayName = DISPLAY_NAME_OVERRIDES[pid] ?? m.full_name.trim();
      const nameKey = toNameKey(m.full_name);
      const wrap = wrapupByKey.get(nameKey) ?? null;
      const compScores = compByPid.get(pid) ?? {};
      const compValues = Object.values(compScores);
      const avgComp = compValues.length
        ? compValues.reduce((a, b) => a + b, 0) / compValues.length
        : null;
      const att = attendByPid.get(pid) ?? {};
      const monthsAttended = Object.values(att).filter(Boolean).length;

      // Merge per-ID and per-name qualitative records so interview rows
      // (which use INT- IDs but match by name) are picked up.
      const q: Record<string, string> = {
        ...(qualByName.get(nameKey) ?? {}),
        ...(qualByPid.get(pid) ?? {}),
      };
      // Andie ↔ Andrea Sarko alias
      if (nameKey === "andrea_sarko") {
        const alt = qualByName.get("andie_sarko") ?? {};
        for (const [k, v] of Object.entries(alt)) if (!q[k]) q[k] = v;
      }

      const quote = registryByName.get(toNameKey(displayName)) ?? null;
      const quoteSource = quote ? "Peer Support Leader celebration export" : null;

      return {
        id: pid,
        fullName: displayName,
        firstName: m.first_name?.trim() ?? "",
        lastName: m.last_name?.trim() ?? "",
        department: m.department_unit?.trim() ?? "",
        jobTitle: m.job_title?.trim() ?? "",
        completedPostTest: toBool(m.completed_post_test),
        monthsAttended,
        avgPostScore: toNum(m.avg_post_score),
        avgCompetencyScore: avgComp,
        quote,
        quoteSource,
        primaryTheme: wrap?.primary_theme?.trim() || null,
        themeTags: wrap?.theme_tags
          ? wrap.theme_tags.split("|").map((s) => s.trim()).filter(Boolean)
          : [],
        hasWrapup: !!wrap,
      };
    })
    .sort((a, b) =>
      a.fullName.localeCompare(b.fullName, "en", { sensitivity: "base" })
    );

  // Cohort-level KPIs
  const registeredCount = master.filter((m) => toBool(m.registered)).length;
  const attendedCount = participants.length;
  const completedPostTestSource = master.filter((m) =>
    toBool(m.completed_post_test)
  ).length;
  // Wrap-up interviews actually held (this is the "completed reflection" count)
  const wrapupCount = participants.filter((p) => p.hasWrapup).length;

  // Per-question competency averages (top 5 + bottom 5 inputs for slide picker)
  const compByQuestion = new Map<string, number[]>();
  for (const c of competency) {
    const n = toNum(c.numeric_score);
    if (n == null) continue;
    const arr = compByQuestion.get(c.question_id) ?? [];
    arr.push(n);
    compByQuestion.set(c.question_id, arr);
  }
  const competencyAverages = [...compByQuestion.entries()]
    .map(([questionId, arr]) => ({
      questionId,
      n: arr.length,
      avg: arr.reduce((a, b) => a + b, 0) / arr.length,
    }))
    .sort((a, b) => b.avg - a.avg);

  // Top wrap-up themes (frequency)
  const themeCounts = new Map<string, number>();
  for (const t of themeMentions) {
    if (!t.theme) continue;
    const k = t.theme.trim();
    if (!k) continue;
    themeCounts.set(k, (themeCounts.get(k) ?? 0) + 1);
  }
  const topThemes = [...themeCounts.entries()]
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Cohort average post-test score (across active completers)
  const postScores = participants
    .map((p) => p.avgPostScore)
    .filter((n): n is number => n != null);
  const avgCohortPostScore = postScores.length
    ? postScores.reduce((a, b) => a + b, 0) / postScores.length
    : null;

  // Average competency score across active completers (cohort-wide)
  const compAcrossActive = participants
    .map((p) => p.avgCompetencyScore)
    .filter((n): n is number => n != null);
  const avgCohortCompetency = compAcrossActive.length
    ? compAcrossActive.reduce((a, b) => a + b, 0) / compAcrossActive.length
    : null;

  const summary = {
    cohortName: "PSL Cohort 2 · 2025–2026",
    registered: registeredCount,
    activeCohort: attendedCount,
    completedPostTest: completedPostTestSource,
    completedReflectionInterviews: wrapupCount,
    avgCohortPostScore,
    avgCohortCompetency,
    monthsOfPractice: 8,
    generatedAt: new Date().toISOString(),
  };

  writeJson(`${OUT_DIR}/psl-summary.json`, summary);
  writeJson(`${OUT_DIR}/psl-participants.json`, participants);
  writeJson(`${OUT_DIR}/psl-competency-averages.json`, competencyAverages);
  writeJson(`${OUT_DIR}/psl-themes.json`, topThemes);
  writeJson(`${OUT_DIR}/psl-quotes.json`, registryQuotes);
}

function readPslRegistryQuotes(): RegistryQuote[] {
  try {
    const csvText = execFileSync("unzip", ["-p", PSL_REGISTRY_ZIP], {
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    });
    const parsed = Papa.parse<string[]>(csvText, {
      header: false,
      skipEmptyLines: true,
    });
    const rows = parsed.data.slice(3);
    return rows
      .map((row) => {
        const name = (row[18] ?? "").trim();
        const quote = cleanRegistryQuote(row[22] ?? "");
        if (!name || !quote) return null;
        return {
          attribution: name,
          quote,
          teamName: "Peer Support Leaders",
          context: null,
          source: "Peer Support Leader celebration export" as const,
        };
      })
      .filter((quote): quote is RegistryQuote => !!quote)
      .sort((a, b) => a.attribution.localeCompare(b.attribution, "en", { sensitivity: "base" }));
  } catch {
    return [];
  }
}

function cleanRegistryQuote(raw: string): string | null {
  const quote = raw.replace(/\s+/g, " ").trim();
  if (quote.length < 40) return null;
  if (/take a pass|no comment|n\/a|none at this time/i.test(quote)) return null;
  return quote;
}

main();
