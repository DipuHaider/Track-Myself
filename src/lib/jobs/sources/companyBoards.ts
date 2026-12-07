import type { CompanyBoardProvider } from "@/lib/jobs/constants";
import type { RawLead, SourceResult } from "@/lib/jobs/types";

/* Public job-board APIs that Greenhouse and Lever offer every customer for
   exactly this purpose: a company's own open roles as JSON. A "board" is the
   company's slug on that provider (boards.greenhouse.io/<slug>,
   jobs.lever.co/<slug>). */
const TIMEOUT_MS = 10_000;
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;

export function validBoardSlug(slug: string): boolean {
  return SLUG.test(slug);
}

type GreenhouseJob = {
  id?: number | string;
  title?: string;
  updated_at?: string;
  first_published?: string;
  location?: { name?: string };
  absolute_url?: string;
  content?: string;
};

function decodeEntities(html: string): string {
  return html
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

export function parseGreenhouse(json: unknown, company: string): RawLead[] {
  const jobs = ((json as { jobs?: GreenhouseJob[] })?.jobs ?? []) as GreenhouseJob[];
  const out: RawLead[] = [];
  for (const job of jobs) {
    if (job.id == null || !job.title || !job.absolute_url) continue;
    const posted = new Date(job.first_published ?? job.updated_at ?? "");
    const location = job.location?.name ?? "";
    out.push({
      source: "greenhouse",
      externalId: `${company}:${job.id}`,
      title: job.title,
      company,
      location,
      url: job.absolute_url,
      postedAt: Number.isNaN(posted.getTime()) ? null : posted,
      description: decodeEntities(job.content ?? ""),
      remote: /remote/i.test(location),
    });
  }
  return out;
}

type LeverPosting = {
  id?: string;
  text?: string;
  createdAt?: number;
  categories?: { location?: string; commitment?: string; team?: string };
  descriptionPlain?: string;
  description?: string;
  additionalPlain?: string;
  lists?: { text?: string; content?: string }[];
  hostedUrl?: string;
  applyUrl?: string;
  workplaceType?: string;
};

export function parseLever(json: unknown, company: string): RawLead[] {
  const postings = (Array.isArray(json) ? json : []) as LeverPosting[];
  const out: RawLead[] = [];
  for (const p of postings) {
    if (!p.id || !p.text || !p.hostedUrl) continue;
    const posted = typeof p.createdAt === "number" ? new Date(p.createdAt) : null;
    const lists = (p.lists ?? []).map((l) => `${l.text ?? ""}\n${l.content ?? ""}`).join("\n");
    const location = p.categories?.location ?? "";
    out.push({
      source: "lever",
      externalId: `${company}:${p.id}`,
      title: p.text,
      company,
      location,
      url: p.hostedUrl,
      applyUrl: p.applyUrl,
      postedAt: posted && !Number.isNaN(posted.getTime()) ? posted : null,
      description: [p.descriptionPlain ?? p.description ?? "", lists, p.additionalPlain ?? ""].filter(Boolean).join("\n\n"),
      remote: p.workplaceType === "remote" || /remote/i.test(location),
    });
  }
  return out;
}

function boardUrl(provider: CompanyBoardProvider, slug: string): string {
  const s = encodeURIComponent(slug.toLowerCase());
  return provider === "greenhouse"
    ? `https://boards-api.greenhouse.io/v1/boards/${s}/jobs?content=true`
    : `https://api.lever.co/v0/postings/${s}?mode=json`;
}

function companyName(slug: string): string {
  return slug.split("-").map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(" ");
}

export async function fetchCompanyBoard(
  provider: CompanyBoardProvider,
  slug: string,
  label = "",
): Promise<SourceResult> {
  if (!validBoardSlug(slug)) return { leads: [], errors: [`"${slug}" is not a valid board name`] };
  const company = label.trim() || companyName(slug);
  try {
    const res = await fetch(boardUrl(provider, slug), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: "manual",
      cache: "no-store",
    });
    if (!res.ok) return { leads: [], errors: [`${company} board answered ${res.status}`] };
    const json = await res.json();
    return { leads: provider === "greenhouse" ? parseGreenhouse(json, company) : parseLever(json, company), errors: [] };
  } catch (err) {
    return { leads: [], errors: [err instanceof Error ? `${company}: ${err.message}` : `${company} board failed`] };
  }
}
