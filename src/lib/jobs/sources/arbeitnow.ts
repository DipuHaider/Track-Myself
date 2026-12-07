import type { RawLead, SearchQuery, SourceResult } from "@/lib/jobs/types";
import { titleMatches } from "@/lib/jobs/filters";

/* Arbeitnow's free job-board API lists recent jobs in Germany, many in
   English and with visa sponsorship, newest first. It has no keyword search,
   so a run fetches the latest pages once and filters them locally. */
const BASE = "https://www.arbeitnow.com/api/job-board-api";
const PAGES = 2;
const TIMEOUT_MS = 10_000;
const CACHE_MS = 10 * 60_000;

type ArbeitnowItem = {
  slug?: string;
  company_name?: string;
  title?: string;
  description?: string;
  remote?: boolean;
  url?: string;
  tags?: string[];
  job_types?: string[];
  location?: string;
  created_at?: number;
};

export function parseArbeitnow(json: unknown): (RawLead & { tags: string })[] {
  const items = ((json as { data?: ArbeitnowItem[] })?.data ?? []) as ArbeitnowItem[];
  const out: (RawLead & { tags: string })[] = [];
  for (const item of items) {
    if (!item.slug || !item.title || !item.company_name || !item.url) continue;
    const created = typeof item.created_at === "number" ? new Date(item.created_at * 1000) : null;
    out.push({
      source: "arbeitnow",
      externalId: item.slug,
      title: item.title,
      company: item.company_name,
      location: item.location ?? "",
      url: item.url,
      postedAt: created && !Number.isNaN(created.getTime()) ? created : null,
      description: item.description ?? "",
      remote: item.remote === true,
      tags: [...(item.tags ?? []), ...(item.job_types ?? [])].join(" "),
    });
  }
  return out;
}

let cache: { at: number; leads: (RawLead & { tags: string })[]; errors: string[] } | null = null;

async function latest(): Promise<{ leads: (RawLead & { tags: string })[]; errors: string[] }> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache;
  const leads: (RawLead & { tags: string })[] = [];
  const errors: string[] = [];
  for (let page = 1; page <= PAGES; page++) {
    try {
      const res = await fetch(`${BASE}?page=${page}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: "manual",
        cache: "no-store",
      });
      if (!res.ok) {
        errors.push(`Arbeitnow answered ${res.status}`);
        break;
      }
      leads.push(...parseArbeitnow(await res.json()));
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "Arbeitnow search failed");
      break;
    }
  }
  cache = { at: Date.now(), leads, errors };
  return cache;
}

export function filterArbeitnow(leads: (RawLead & { tags: string })[], q: SearchQuery): RawLead[] {
  const place = q.location.trim().toLowerCase();
  return leads
    .filter((l) => titleMatches(l.title, [q.keywords], l.tags))
    .filter((l) => !place || l.remote === true || (l.location ?? "").toLowerCase().includes(place))
    .map((l) => {
      const lead: RawLead & { tags?: string } = { ...l };
      delete lead.tags;
      return lead;
    });
}

export async function searchArbeitnow(q: SearchQuery): Promise<SourceResult> {
  const { leads, errors } = await latest();
  return { leads: filterArbeitnow(leads, q), errors };
}
