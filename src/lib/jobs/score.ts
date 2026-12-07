import type { CVContent } from "@/types/cv";
import { cvSections, postingTerms } from "@/lib/ai/jobFit";
import { yearsOfExperience } from "@/lib/cv/experience";
import { SENIORITY_LEVELS, type PostingLanguage, type SeniorityLevel } from "@/lib/jobs/constants";
import { explicitSeniority, postingLanguage } from "@/lib/jobs/filters";

const GERMAN_STOP = new Set([
  "und", "oder", "der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines",
  "mit", "für", "fur", "von", "bei", "auf", "aus", "als", "auch", "sich", "sie", "wir", "ihr", "ihre", "ihren",
  "ihrer", "unser", "unsere", "unseren", "unserem", "unserer", "zum", "zur", "über", "uber", "nach", "sowie",
  "sind", "ist", "wird", "werden", "haben", "hast", "hat", "dich", "dir", "du", "deine", "deinen", "deiner",
  "freuen", "bieten", "suchen", "aufgaben", "profil", "kenntnisse", "erfahrung", "erfahrungen", "gute", "sehr",
  "team", "teams", "unternehmen", "bewerbung", "standort", "vollzeit", "teilzeit", "möglich", "moglich", "mwd",
  "m/w/d", "gmbh", "bereich", "rahmen", "neue", "neuen", "eigenverantwortlich", "arbeiten", "arbeitest",
  "bringst", "mit", "dein", "deiner", "vorteile", "benefits", "jobs", "job", "stelle", "stellen",
]);

function tokenSet(text: string): Set<string> {
  return new Set(
    text.toLowerCase().split(/[^a-z0-9+#äöüß]+/).filter((w) => w.length >= 2),
  );
}

export const FIT_WEIGHTS = { skills: 50, title: 20, seniority: 10, language: 10, location: 10 } as const;
export type FitCriterionKey = keyof typeof FIT_WEIGHTS;
export type FitCriterion = { key: FitCriterionKey; points: number; max: number; note: string };
export type FitScore = { score: number; matched: string[]; missing: string[]; breakdown: FitCriterion[] };

export type FitPosting = {
  title: string;
  description: string;
  city?: string;
  country?: string;
  remote?: boolean;
};

function candidateLevel(years: number): SeniorityLevel {
  if (years < 2) return "junior";
  if (years < 5) return "mid";
  if (years < 9) return "senior";
  return "lead";
}

const LANGUAGE_NAMES: Record<PostingLanguage, RegExp> = {
  de: /german|deutsch/i,
  en: /english|englisch/i,
};

/* 3 = fluent or native, 2 = good working level, 1 = intermediate, 0 = basic. */
function languageStrength(level: string, mother: boolean): number {
  if (mother || /native|mother|mutter/i.test(level)) return 3;
  if (/\bC[12]\b|fluent|flie(ss|ß)end|verhandlungssicher|proficient|business/i.test(level)) return 3;
  if (/\bB2\b|good|gut|professional|upper/i.test(level)) return 2;
  if (/\bB1\b|intermediate/i.test(level)) return 1;
  return 0;
}

function seniorityCriterion(cv: CVContent, title: string, now: Date): FitCriterion | null {
  const wanted = explicitSeniority(title);
  const years = yearsOfExperience(cv, now);
  if (!wanted || years <= 0) return null;
  const have = candidateLevel(years);
  const distance = Math.abs(SENIORITY_LEVELS.indexOf(wanted) - SENIORITY_LEVELS.indexOf(have));
  const points = Math.max(0, FIT_WEIGHTS.seniority - distance * 5);
  return { key: "seniority", points, max: FIT_WEIGHTS.seniority, note: `${wanted} role; about ${years} years in your CV` };
}

function languageCriterion(cv: CVContent, description: string): FitCriterion | null {
  const lang = postingLanguage(description);
  const languages = cv.languages ?? [];
  if (!lang || !languages.length) return null;
  const strength = Math.max(
    -1,
    ...languages.filter((l) => LANGUAGE_NAMES[lang].test(l.name ?? "")).map((l) => languageStrength(l.level ?? "", l.mother === true)),
  );
  const points = strength >= 2 ? FIT_WEIGHTS.language : strength === 1 ? FIT_WEIGHTS.language / 2 : 0;
  const name = lang === "de" ? "German" : "English";
  const note = strength < 0 ? `Posting in ${name}; not listed in your CV` : `Posting in ${name}; your CV lists it`;
  return { key: "language", points, max: FIT_WEIGHTS.language, note };
}

function locationCriterion(cv: CVContent, p: FitPosting): FitCriterion | null {
  if (p.remote) return { key: "location", points: FIT_WEIGHTS.location, max: FIT_WEIGHTS.location, note: "Remote or home office possible" };
  const home = (cv.contact?.city ?? "").toLowerCase();
  const city = (p.city ?? "").trim().toLowerCase();
  const country = (p.country ?? "").trim().toLowerCase();
  if (!home || (!city && !country)) return null;
  if (city && home.includes(city)) return { key: "location", points: FIT_WEIGHTS.location, max: FIT_WEIGHTS.location, note: `In ${p.city}, your city` };
  if (country && home.includes(country)) return { key: "location", points: 6, max: FIT_WEIGHTS.location, note: `In your country (${p.country})` };
  return { key: "location", points: 2, max: FIT_WEIGHTS.location, note: "Would mean relocating" };
}

/* Five transparent criteria instead of one opaque number. Skills and title are
   word overlap between the CV and the posting; level, language and location
   only count when both sides state them, and the total is rescaled over the
   criteria that could be judged. It ranks a list cheaply and deterministically;
   it is not a judgement of ability, and the UI labels it as such. */
export function fitScore(cv: CVContent, posting: FitPosting, now = new Date()): FitScore {
  const cvWords = tokenSet(cvSections(cv));
  const terms = postingTerms(`${posting.title}\n${posting.description}`).filter((t) => !GERMAN_STOP.has(t));
  if (!terms.length || !cvWords.size) return { score: 0, matched: [], missing: [], breakdown: [] };

  const matched = terms.filter((t) => cvWords.has(t));
  const missing = terms.filter((t) => !cvWords.has(t));
  const considered = Math.min(terms.length, 60);
  const ratio = matched.length / considered;
  const titleTerms = postingTerms(posting.title).filter((t) => !GERMAN_STOP.has(t));
  const titleMatched = titleTerms.filter((t) => cvWords.has(t)).length;
  const titleHit = titleTerms.length ? titleMatched / titleTerms.length : 0;

  const breakdown: FitCriterion[] = [
    {
      key: "skills",
      points: Math.round(Math.min(1, ratio / 0.45) * FIT_WEIGHTS.skills),
      max: FIT_WEIGHTS.skills,
      note: `${Math.min(matched.length, considered)} of ${considered} posting terms appear in your CV`,
    },
    {
      key: "title",
      points: Math.round(titleHit * FIT_WEIGHTS.title),
      max: FIT_WEIGHTS.title,
      note: titleTerms.length ? `${titleMatched} of ${titleTerms.length} title words appear in your CV` : "No title words to compare",
    },
  ];
  for (const c of [
    seniorityCriterion(cv, posting.title, now),
    languageCriterion(cv, posting.description),
    locationCriterion(cv, posting),
  ]) {
    if (c) breakdown.push(c);
  }

  const points = breakdown.reduce((s, c) => s + c.points, 0);
  const max = breakdown.reduce((s, c) => s + c.max, 0);
  const score = Math.round((points / max) * 100);
  return {
    score: Math.max(0, Math.min(100, score)),
    matched: matched.slice(0, 20),
    missing: missing.slice(0, 12),
    breakdown,
  };
}
