export const JOB_SOURCES = ["ba", "adzuna", "arbeitnow", "extension"] as const;
export type JobSource = (typeof JOB_SOURCES)[number];

export const JOB_SOURCE_LABELS: Record<JobSource, string> = {
  ba: "Bundesagentur für Arbeit (also Make it in Germany)",
  adzuna: "Adzuna",
  arbeitnow: "Arbeitnow (English-friendly, Germany)",
  extension: "Browser extension (LinkedIn, XING, StepStone)",
};

export const ADZUNA_COUNTRIES = ["de", "at", "ch", "nl", "be", "gb", "fr", "es", "it", "pl", "us", "ca", "au"] as const;
export type AdzunaCountry = (typeof ADZUNA_COUNTRIES)[number];
export const ADZUNA_COUNTRY_LABELS: Record<AdzunaCountry, string> = {
  de: "Germany", at: "Austria", ch: "Switzerland", nl: "Netherlands", be: "Belgium", gb: "United Kingdom",
  fr: "France", es: "Spain", it: "Italy", pl: "Poland", us: "United States", ca: "Canada", au: "Australia",
};

export const COMPANY_BOARD_PROVIDERS = ["greenhouse", "lever"] as const;
export type CompanyBoardProvider = (typeof COMPANY_BOARD_PROVIDERS)[number];
export const COMPANY_BOARDS_MAX = 20;

export const EMPLOYMENT_TYPES = ["fulltime", "parttime", "minijob"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  fulltime: "Full-time",
  parttime: "Part-time",
  minijob: "Minijob",
};

export const SENIORITY_LEVELS = ["junior", "mid", "senior", "lead"] as const;
export type SeniorityLevel = (typeof SENIORITY_LEVELS)[number];
export const SENIORITY_LABELS: Record<SeniorityLevel, string> = {
  junior: "Junior / entry",
  mid: "Mid (no level in the title)",
  senior: "Senior",
  lead: "Lead / head / principal",
};

export const POSTING_LANGUAGES = ["de", "en"] as const;
export type PostingLanguage = (typeof POSTING_LANGUAGES)[number];
export const POSTING_LANGUAGE_LABELS: Record<PostingLanguage, string> = { de: "German", en: "English" };

export const SEARCH_FREQUENCIES = ["daily", "weekly"] as const;
export type SearchFrequency = (typeof SEARCH_FREQUENCIES)[number];
export const WEEKDAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export const SEARCH_ROLES_MAX = 2;

export const LEAD_SOURCES = [
  "ba", "adzuna", "arbeitnow", "greenhouse", "lever", "linkedin", "xing", "stepstone", "indeed", "manual", "email-alert",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_STATUSES = [
  "new", "shortlisted", "dismissed", "preparing", "ready", "applying", "submitted", "expired", "failed",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  shortlisted: "Shortlisted",
  dismissed: "Dismissed",
  preparing: "Preparing",
  ready: "Ready for review",
  applying: "Applying",
  submitted: "Submitted",
  expired: "Expired",
  failed: "Needs attention",
};

export const OPEN_LEAD_STATUSES: readonly LeadStatus[] = ["new", "shortlisted", "preparing", "ready", "applying", "failed"];
