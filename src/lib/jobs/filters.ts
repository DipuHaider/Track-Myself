import {
  SEARCH_ROLES_MAX,
  type PostingLanguage,
  type SearchFrequency,
  type SeniorityLevel,
} from "@/lib/jobs/constants";
import type { LeadDraft } from "@/lib/jobs/types";

export type SearchFilters = {
  keywords: string;
  roles?: string[];
  seniority?: SeniorityLevel[];
  languages?: PostingLanguage[];
  skilledOnly?: boolean;
  frequency?: SearchFrequency;
  weekday?: number;
  maxAgeDays?: number;
};

export const WEEKLY_MIN_AGE_DAYS = 7;

/* The primary keywords plus up to two alternative titles, each one query to
   every source. Case-insensitive duplicates are dropped so "Frontend" and
   "frontend" do not cost two calls. */
export function queryKeywords(s: Pick<SearchFilters, "keywords" | "roles">): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of [s.keywords, ...(s.roles ?? [])]) {
    const kw = (raw ?? "").replace(/\s+/g, " ").trim();
    if (kw.length < 2 || seen.has(kw.toLowerCase())) continue;
    seen.add(kw.toLowerCase());
    out.push(kw);
    if (out.length > SEARCH_ROLES_MAX) break;
  }
  return out;
}

/* The scheduled run honours the cadence; "Search now" and the API run every
   active search regardless, because the owner asked for it explicitly. */
export function dueOnScheduledRun(s: Pick<SearchFilters, "frequency" | "weekday">, now: Date): boolean {
  if (s.frequency !== "weekly") return true;
  return now.getUTCDay() === (s.weekday ?? 1);
}

/* A weekly search must look back at least a week or it would miss most of
   what was posted since its last run. */
export function effectiveMaxAge(s: Pick<SearchFilters, "frequency" | "maxAgeDays">): number {
  const days = s.maxAgeDays ?? 3;
  return s.frequency === "weekly" ? Math.max(days, WEEKLY_MIN_AGE_DAYS) : days;
}

const LEAD_WORDS = /\b(lead|head|principal|staff|director|direktor|chief|cto|vp)\b|leiter|leitung|teamlead/i;
const SENIOR_WORDS = /\b(senior|sr|erfahren|erfahrene|erfahrener|expert|experte|expertin)\b/i;
const JUNIOR_WORDS =
  /\b(junior|jr|trainee|einsteiger|berufseinsteiger|graduate|entry|werkstudent|werkstudentin|praktikant|praktikantin|praktikum|intern|internship|azubi|ausbildung)\b/i;

export function explicitSeniority(title: string): Exclude<SeniorityLevel, "mid"> | null {
  const t = title ?? "";
  if (LEAD_WORDS.test(t)) return "lead";
  if (SENIOR_WORDS.test(t)) return "senior";
  if (JUNIOR_WORDS.test(t)) return "junior";
  return null;
}

/* Read from the title only. A title without a level word counts as mid, which
   is how most postings that leave it out are meant. */
export function seniorityOf(title: string): SeniorityLevel {
  return explicitSeniority(title) ?? "mid";
}

const DE_WORDS = new Set([
  "und", "der", "die", "das", "mit", "für", "wir", "sie", "ihre", "ist", "von", "zu", "auf", "eine", "ein", "bei",
  "im", "den", "des", "oder", "sowie", "nicht", "sich", "unsere", "unser", "über", "werden", "haben", "dich", "du",
]);
const EN_WORDS = new Set([
  "and", "the", "with", "for", "we", "you", "your", "is", "of", "to", "on", "our", "are", "will", "have", "this",
  "be", "as", "at", "or", "from", "who", "what",
]);

/* A stop-word count over the start of the description. Returns null when the
   text is too short or too mixed to tell, so unknown postings are kept rather
   than filtered out. */
export function postingLanguage(text: string | null | undefined): PostingLanguage | null {
  const words = (text ?? "").slice(0, 4000).toLowerCase().match(/[a-zäöüß]+/g) ?? [];
  let de = 0;
  let en = 0;
  for (const w of words) {
    if (DE_WORDS.has(w)) de++;
    else if (EN_WORDS.has(w)) en++;
  }
  if (de + en < 12) return null;
  if (de >= en * 1.5) return "de";
  if (en >= de * 1.5) return "en";
  return null;
}

/* Make it in Germany leaves out unskilled jobs. The public Bundesagentur API
   has no clean flag for that, so this approximates it from the title. */
const UNSKILLED = /(helfer|aushilfe|hilfskraft|ungelernt|minijob|reinigungskraft)/i;

export function looksUnskilled(title: string): boolean {
  return UNSKILLED.test(title ?? "");
}

/* For sources that cannot search by keyword (Arbeitnow, company boards):
   every word of one of the search's titles must appear in the posting's
   title or tags. */
export function titleMatches(title: string, keywords: string[], extra = ""): boolean {
  const hay = `${title} ${extra}`.toLowerCase();
  return keywords.some((kw) => {
    const words = kw.toLowerCase().split(/[^a-z0-9+#äöüß]+/).filter((w) => w.length >= 2);
    return words.length > 0 && words.every((w) => hay.includes(w));
  });
}

export type FilterResult = { kept: LeadDraft[]; dropped: number };

export function applySearchFilters(drafts: LeadDraft[], s: SearchFilters): FilterResult {
  const seniority = new Set(s.seniority ?? []);
  const languages = new Set(s.languages ?? []);
  const kept: LeadDraft[] = [];
  for (const d of drafts) {
    if (s.skilledOnly && looksUnskilled(d.title)) continue;
    if (seniority.size && !seniority.has(seniorityOf(d.title))) continue;
    if (languages.size) {
      const lang = postingLanguage(d.description);
      if (lang && !languages.has(lang)) continue;
    }
    kept.push(d);
  }
  return { kept, dropped: drafts.length - kept.length };
}
