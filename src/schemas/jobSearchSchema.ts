import { z } from "zod";
import {
  ADZUNA_COUNTRIES, EMPLOYMENT_TYPES, JOB_SOURCES, POSTING_LANGUAGES, SEARCH_FREQUENCIES, SEARCH_ROLES_MAX, SENIORITY_LEVELS,
} from "@/lib/jobs/constants";

const SEARCH_URL_HOSTS = /(^|\.)(linkedin\.com|xing\.com|stepstone\.de)$/i;

const searchUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((raw) => {
    try {
      const u = new URL(raw);
      return u.protocol === "https:" && SEARCH_URL_HOSTS.test(u.hostname);
    } catch {
      return false;
    }
  }, "Saved-search links must be https links on linkedin.com, xing.com or stepstone.de.");

export const jobSearchSchema = z.object({
  name: z.string().trim().min(1).max(80),
  keywords: z.string().trim().min(2).max(200),
  roles: z.array(z.string().trim().min(2).max(120)).max(SEARCH_ROLES_MAX).default([]),
  employmentTypes: z.array(z.enum(EMPLOYMENT_TYPES)).max(EMPLOYMENT_TYPES.length).default([]),
  seniority: z.array(z.enum(SENIORITY_LEVELS)).max(SENIORITY_LEVELS.length).default([]),
  languages: z.array(z.enum(POSTING_LANGUAGES)).max(POSTING_LANGUAGES.length).default([]),
  excludeAgencies: z.boolean().default(false),
  skilledOnly: z.boolean().default(false),
  adzunaCountry: z.enum(ADZUNA_COUNTRIES).default("de"),
  frequency: z.enum(SEARCH_FREQUENCIES).default("daily"),
  weekday: z.number().int().min(0).max(6).default(1),
  location: z.string().trim().max(120).default(""),
  radiusKm: z.number().int().min(0).max(200).default(25),
  remote: z.boolean().default(false),
  sources: z.array(z.enum(JOB_SOURCES)).min(1).max(JOB_SOURCES.length).default(["ba", "adzuna"]),
  maxAgeDays: z.number().int().min(1).max(14).default(3),
  excludeCompanies: z.array(z.string().trim().min(1).max(120)).max(50).default([]),
  extensionUrls: z.array(searchUrl).max(10).default([]),
  active: z.boolean().default(true),
});

export const jobSearchPatchSchema = jobSearchSchema.partial();

export type JobSearchInput = z.infer<typeof jobSearchSchema>;

export const JOB_SEARCH_LIMIT = 10;
