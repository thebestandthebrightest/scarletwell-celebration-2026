/**
 * Extracts and normalizes ScarletWell grants data (2024–25 and 2025–26)
 * from SW-Studio-overhaul.
 *
 * - 2025–2026 projects: full team roster, sponsor, members
 * - Cycle comparison: 2024–25 vs 2025–26 WOW + CG totals
 *
 * Source of truth: scarletwell-cycle-data-v4-cleaned.json
 */
import fs from "node:fs";
import path from "node:path";
import { writeJson } from "./lib/csv";

const SW_DATA =
  "/Users/vivian/Code/SW-Studio-overhaul/src/lib/sample-data/scarletwell-cycle-data-v4-cleaned.json";
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "data", "generated");
const MANUAL_TEAMS_PATH = path.join(ROOT, "data", "manual", "grant-teams.json");

type RawProject = {
  id: string;
  name: string;
  cycle_id: "2024-2025" | "2025-2026";
  grant_family_id: "WOW" | "CG";
  grant_family_label: string;
  lead_team?: string[] | null;
  sponsor?: string | null;
  lead_contact?: string | null;
  email?: string | null;
  school_unit?: string | null;
  campus?: string | null;
  description?: string | null;
  sessions_count?: number | null;
  session_attendance?: number[] | null;
  participants_unique?: number | null;
  participants_duplicated?: number | null;
  budget?: number | null;
  format_type?: string | null;
  wellness_dimensions?: string[];
  impact_summary?: string | null;
  representative_quote?: string | null;
  lessons_learned?: string[];
  team_raw?: string | null;
  team_members?: string[] | null;
  faculty_staff_leads?: string[] | null;
  feedback_summary?: string | null;
  accomplishments?: string | null;
  other_comments?: string | null;
  final_report_status?: string | null;
  final_report_source_file?: string | null;
};

type RawCycleSummary = {
  cycle: string;
  grant_family: string;
  grant_family_id: "WOW" | "CG";
  number_of_grants: number | null;
  number_of_faculty_staff_recipients: number | null;
  number_of_student_recipients: number | null;
  schools_units_represented: number | null;
  number_of_activities: number | null;
  reported_total_participants: number | null;
  total_budget: number | null;
};

type RawDataset = {
  cycle_summaries: RawCycleSummary[];
  projects: RawProject[];
};

type ManualTeam = {
  primaryLead?: string;
  leads?: string[];
  leadAffiliation?: string;
  sponsors?: string[];
  members?: string[];
  // Optional editorial title override — used when the source name is too
  // long or strips a brand-voice character (e.g. Resinate's exclamation).
  displayName?: string;
};

type ManualTeams = { teams: Record<string, ManualTeam> };

// Trim a long subtitle off the program name. Keeps the punchy first phrase
// that reads from across a room without ever appending an ellipsis.
function shortName(name: string): string {
  const trimmed = name.trim();
  const splitAt = trimmed.search(/[:!—–]/);
  if (splitAt > 6 && splitAt < trimmed.length - 1) {
    return trimmed.slice(0, splitAt).trim();
  }
  // No punctuation hint — return as-is. The slide template can size to fit.
  return trimmed;
}

function main() {
  const raw: RawDataset = JSON.parse(fs.readFileSync(SW_DATA, "utf8"));
  const manual: ManualTeams = JSON.parse(fs.readFileSync(MANUAL_TEAMS_PATH, "utf8"));

  const projects25 = raw.projects.filter((p) => p.cycle_id === "2025-2026");

  const projects = projects25
    .map((p) => {
      const overrides = manual.teams[p.id] ?? {};
      const primaryLead = overrides.primaryLead ?? p.lead_contact ?? null;
      const leads = (overrides.leads ?? [primaryLead].filter(Boolean)) as string[];
      const sponsors =
        overrides.sponsors ?? (p.sponsor ? [p.sponsor.split(",")[0].trim()] : []);
      const members = overrides.members ?? [];
      const leadAffiliation = overrides.leadAffiliation ?? p.school_unit ?? null;

      const reach = p.participants_duplicated ?? null;
      const sessions = p.sessions_count ?? null;
      const budget = p.budget ?? null;

      return {
        id: p.id,
        name: p.name,
        displayName: overrides.displayName ?? shortName(p.name),
        cycleId: p.cycle_id,
        family: p.grant_family_id,
        familyLabel: p.grant_family_label,
        primaryLead,
        leads,
        sponsors,
        members,
        leadAffiliation,
        campus: p.campus ?? null,
        sessions,
        reach,
        budget,
        format: p.format_type ?? null,
        wellnessDimensions: p.wellness_dimensions ?? [],
        impactSummary: p.impact_summary ?? null,
        quote: p.representative_quote ?? null,
        quoteContext: null,
        finalReportStatus: p.final_report_status ?? null,
      };
    })
    // Alphabetical sort by displayName (case-insensitive)
    .sort((a, b) =>
      a.displayName.localeCompare(b.displayName, "en", { sensitivity: "base" })
    );

  // Ecosystem totals for 2025–2026 (both families)
  const summaries25 = raw.cycle_summaries.filter((s) => s.cycle === "2025-2026");
  const totalGrants = summaries25.reduce((s, c) => s + (c.number_of_grants ?? 0), 0);
  const totalActivities = summaries25.reduce(
    (s, c) => s + (c.number_of_activities ?? 0),
    0
  );
  const totalParticipants = summaries25.reduce(
    (s, c) => s + (c.reported_total_participants ?? 0),
    0
  );
  const totalBudget = summaries25.reduce((s, c) => s + (c.total_budget ?? 0), 0);
  const distinctSchoolsUnits = projects
    .map((p) => p.leadAffiliation ?? "")
    .filter((s) => !!s)
    .reduce((acc: Set<string>, v) => acc.add(v), new Set()).size;

  const ecosystem = {
    cycle: "2025-2026",
    totalGrants,
    totalActivities,
    totalParticipants,
    totalBudget,
    distinctSchoolsUnits,
    woWGrants: projects.filter((p) => p.family === "WOW").length,
    cgGrants: projects.filter((p) => p.family === "CG").length,
    generatedAt: new Date().toISOString(),
  };

  // 2024–25 vs 2025–26 comparison
  function aggregate(cycle: "2024-2025" | "2025-2026") {
    const s = raw.cycle_summaries.filter((x) => x.cycle === cycle);
    return {
      cycle,
      grants: s.reduce((acc, c) => acc + (c.number_of_grants ?? 0), 0),
      activities: s.reduce((acc, c) => acc + (c.number_of_activities ?? 0), 0),
      participants: s.reduce(
        (acc, c) => acc + (c.reported_total_participants ?? 0),
        0
      ),
      totalBudget: s.reduce((acc, c) => acc + (c.total_budget ?? 0), 0),
      schoolsUnits: Math.max(...s.map((c) => c.schools_units_represented ?? 0), 0),
      wow: s.find((c) => c.grant_family_id === "WOW") ?? null,
      cg: s.find((c) => c.grant_family_id === "CG") ?? null,
    };
  }
  const comparison = {
    prior: aggregate("2024-2025"),
    current: aggregate("2025-2026"),
    generatedAt: new Date().toISOString(),
  };

  // Curated quotes (only those with non-null quote)
  const quotes = projects
    .filter((p) => p.quote && p.quote.trim().length > 0)
    .map((p) => ({
      attribution: p.displayName,
      family: p.family,
      familyLabel: p.familyLabel,
      quote: p.quote!.trim(),
      context: p.quoteContext ?? null,
    }));

  writeJson(`${OUT_DIR}/grants-projects.json`, projects);
  writeJson(`${OUT_DIR}/grants-ecosystem.json`, ecosystem);
  writeJson(`${OUT_DIR}/grants-comparison.json`, comparison);
  writeJson(`${OUT_DIR}/grants-quotes.json`, quotes);
}

main();
