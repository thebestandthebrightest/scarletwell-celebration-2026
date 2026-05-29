// Types for the celebration presentation data layer.
// These mirror the shape emitted by /scripts/extract-*.ts.

export type PslSummary = {
  cohortName: string;
  registered: number;
  activeCohort: number;
  completedPostTest: number;
  completedReflectionInterviews: number;
  avgCohortPostScore: number | null;
  avgCohortCompetency: number | null;
  monthsOfPractice: number;
  generatedAt: string;
};

export type PslParticipant = {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  department: string;
  jobTitle: string;
  completedPostTest: boolean;
  monthsAttended: number;
  avgPostScore: number | null;
  avgCompetencyScore: number | null;
  quote: string | null;
  quoteSource: string | null;
  primaryTheme: string | null;
  themeTags: string[];
  hasWrapup: boolean;
};

export type ThemeFrequency = { theme: string; count: number };

export type CompetencyAverage = {
  questionId: string;
  n: number;
  avg: number;
};

export type Quote = {
  attribution: string;
  quote: string;
  teamName?: string | null;
  family?: "WOW" | "CG" | null;
  familyLabel?: string | null;
  context?: string | null;
  theme?: string | null;
};

export type GrantRecipientQuote = {
  quote: string;
  attribution: string;
  source?: string | null;
};

export type GrantProject = {
  id: string;
  name: string;
  displayName: string;
  cycleId: "2025-2026" | "2024-2025";
  family: "WOW" | "CG";
  familyLabel: string;
  primaryLead: string | null;
  leads: string[];
  sponsors: string[];
  members: string[];
  leadAffiliation: string | null;
  campus: string | null;
  sessions: number | null;
  reach: number | null;
  budget: number | null;
  format: string | null;
  wellnessDimensions: string[];
  impactSummary: string | null;
  quote: string | null;
  quoteContext: string | null;
  finalReportStatus: string | null;
};

export type GrantsEcosystem = {
  cycle: string;
  totalGrants: number;
  totalActivities: number;
  totalParticipants: number;
  totalBudget: number;
  distinctSchoolsUnits: number;
  woWGrants: number;
  cgGrants: number;
  generatedAt: string;
};

export type CycleAggregate = {
  cycle: "2024-2025" | "2025-2026";
  grants: number;
  activities: number;
  participants: number;
  totalBudget: number;
  schoolsUnits: number;
  wow: { number_of_grants: number | null; number_of_activities: number | null; reported_total_participants: number | null; total_budget: number | null } | null;
  cg: { number_of_grants: number | null; number_of_activities: number | null; reported_total_participants: number | null; total_budget: number | null } | null;
};

export type GrantsComparison = {
  prior: CycleAggregate;
  current: CycleAggregate;
  generatedAt: string;
};

export type SlideshowConfig = {
  loopSeconds: number;
  transitionMs: number;
  showLogoCornerOnTitleSlides: boolean;
  hiddenSlideIds: string[];
  slideOrderOverride: string[] | null;
  eventMeta: {
    eventName: string;
    eventDate: string;
    venue: string;
    academicYear: string;
  };
};

export type SlideshowMediaAsset = {
  src: string;
  kind: "photo" | "flyer";
  teamId?: string | null;
  teamLabel?: string | null;
};

export type SlideshowAssets = {
  generatedAt: string;
  psl: SlideshowMediaAsset[];
  grants: Record<string, SlideshowMediaAsset[]>;
  announcement: SlideshowMediaAsset | null;
  unmatched: string[];
};

export type ManualOverrides = {
  photoMap: {
    psl: Record<string, string | null>;
    grants: Record<string, string | null>;
  };
  recognitionLabels: {
    psl: Record<string, string | null>;
    grants: Record<string, string | null>;
  };
  quoteOverrides: { additionalQuotes: Quote[] };
  grantRecipientQuotes: Record<string, GrantRecipientQuote>;
};
