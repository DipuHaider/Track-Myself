import { assertSafeBaseUrl } from "@/lib/net/safeUrl";
import { htmlToText, platformFromUrl } from "@/lib/jobs/normalise";

export type ImportedJob = {
  jobTitle: string;
  companyName: string;
  location: string;
  jobDescription: string;
  jobPostUrl: string;
  platform: string;
  postedAt: string | null;
  deadline: string | null;
  salary: string;
  employmentType: string;
  source: "json-ld" | "page-title";
};

const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;

/* LinkedIn and XING answer a server with a sign-in page, and their terms
   forbid fetching postings this way; the extension reads them in the
   person's own browser instead. */
const USE_EXTENSION = /(^|\.)(linkedin\.com|xing\.com)$/i;

type Json = Record<string, unknown>;

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : v == null ? [] : [v];
}

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function isJobPosting(v: unknown): v is Json {
  const t = (v as Json | null)?.["@type"];
  return asArray(t).some((x) => x === "JobPosting");
}

function findJobPosting(node: unknown, depth = 0): Json | null {
  if (depth > 4 || node == null) return null;
  if (isJobPosting(node)) return node as Json;
  for (const child of [...asArray((node as Json)["@graph"]), ...(Array.isArray(node) ? node : [])]) {
    const hit = findJobPosting(child, depth + 1);
    if (hit) return hit;
  }
  return null;
}

function placeOf(posting: Json): string {
  const parts: string[] = [];
  for (const loc of asArray(posting.jobLocation)) {
    const address = ((loc as Json)?.address ?? {}) as Json;
    const city = text(address.addressLocality);
    const country = typeof address.addressCountry === "string" ? address.addressCountry : text((address.addressCountry as Json)?.name);
    const label = [city, country].filter(Boolean).join(", ");
    if (label && !parts.includes(label)) parts.push(label);
  }
  if (!parts.length && text(posting.jobLocationType) === "TELECOMMUTE") parts.push("Remote");
  return parts.slice(0, 3).join("; ");
}

function salaryOf(posting: Json): string {
  const base = (posting.baseSalary ?? {}) as Json;
  const value = (base.value ?? {}) as Json;
  const currency = text(base.currency) || text(value.currency);
  const min = Number(value.minValue ?? value.value);
  const max = Number(value.maxValue);
  const unit = text(value.unitText).toLowerCase();
  if (!Number.isFinite(min) || min <= 0) return "";
  const fmt = (n: number) => Math.round(n).toLocaleString("de-DE");
  const range = Number.isFinite(max) && max > min ? `${fmt(min)} – ${fmt(max)}` : fmt(min);
  return [currency, range, unit ? `/ ${unit}` : ""].filter(Boolean).join(" ").slice(0, 200);
}

function isoDate(v: unknown): string | null {
  const d = new Date(text(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function metaContent(html: string, prop: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']*)["']`, "i");
  return htmlToText(html.match(re)?.[1] ?? "");
}

/* schema.org JobPosting is what search engines read, so most career sites and
   ATS pages (Personio, Greenhouse, Workday, StepStone, company sites) publish
   it. Without one, only the page title is offered and the person fills in
   the rest. */
export function extractJobPosting(html: string, url: string): ImportedJob | null {
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const block of blocks) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(block[1].trim());
    } catch {
      continue;
    }
    const posting = findJobPosting(parsed);
    if (!posting) continue;
    const org = asArray(posting.hiringOrganization)[0] as Json | undefined;
    const title = htmlToText(text(posting.title));
    if (!title) continue;
    return {
      jobTitle: title.slice(0, 300),
      companyName: htmlToText(text(org?.name)).slice(0, 200),
      location: placeOf(posting).slice(0, 200),
      jobDescription: htmlToText(text(posting.description)).slice(0, 24_000),
      jobPostUrl: text(posting.url) || url,
      platform: platformFromUrl(url),
      postedAt: isoDate(posting.datePosted),
      deadline: isoDate(posting.validThrough),
      salary: salaryOf(posting),
      employmentType: asArray(posting.employmentType).map(text).filter(Boolean).join(", ").slice(0, 120),
      source: "json-ld",
    };
  }
  const title = metaContent(html, "og:title") || htmlToText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  if (!title) return null;
  return {
    jobTitle: title.slice(0, 300),
    companyName: metaContent(html, "og:site_name").slice(0, 200),
    location: "",
    jobDescription: metaContent(html, "og:description").slice(0, 24_000),
    jobPostUrl: url,
    platform: platformFromUrl(url),
    postedAt: null,
    deadline: null,
    salary: "",
    employmentType: "",
    source: "page-title",
  };
}

export type ImportResult = { ok: true; job: ImportedJob } | { ok: false; error: string };

export async function importJobFromUrl(raw: string): Promise<ImportResult> {
  let current = (raw ?? "").trim();
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const safe = await assertSafeBaseUrl(current, { label: "The job link", useAllowlist: false });
    if (!safe.ok) return { ok: false, error: safe.error };
    if (USE_EXTENSION.test(new URL(current).hostname)) {
      return { ok: false, error: "LinkedIn and XING postings can't be fetched by the server. Open the job and save it with the browser extension." };
    }
    let res: Response;
    try {
      res = await fetch(current, {
        headers: { Accept: "text/html,application/xhtml+xml", "User-Agent": "TrackMyself job import (+https://trackmyself.webarden.tech)" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: "manual",
        cache: "no-store",
      });
    } catch {
      return { ok: false, error: "The page did not answer in time." };
    }
    if (res.status >= 300 && res.status < 400) {
      const next = res.headers.get("location");
      if (!next) return { ok: false, error: "The page redirected without a destination." };
      current = new URL(next, current).toString();
      continue;
    }
    if (!res.ok) return { ok: false, error: `The page answered ${res.status}.` };
    if (!/html/i.test(res.headers.get("content-type") ?? "")) return { ok: false, error: "That link is not a web page." };
    const declared = Number(res.headers.get("content-length") ?? 0);
    if (declared > MAX_BYTES) return { ok: false, error: "That page is too large to read." };
    const buf = await res.arrayBuffer();
    if (buf.byteLength > MAX_BYTES) return { ok: false, error: "That page is too large to read." };
    const job = extractJobPosting(new TextDecoder().decode(buf), current);
    return job ? { ok: true, job } : { ok: false, error: "No job details found on that page. Fill the form in by hand." };
  }
  return { ok: false, error: "Too many redirects." };
}
