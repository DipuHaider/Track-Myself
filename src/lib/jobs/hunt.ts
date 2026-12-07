import dbConnect from "@/lib/db";
import JobSearch from "@/models/JobSearch";
import JobLead from "@/models/JobLead";
import User from "@/models/User";
import { resolveGenerationContent } from "@/lib/cv/generatePipeline";
import { searchBa, baDetail, miigListing } from "@/lib/jobs/sources/ba";
import { searchAdzuna } from "@/lib/jobs/sources/adzuna";
import { toLeadDraft, withinAge } from "@/lib/jobs/normalise";
import { ingestLeads, expireLeads } from "@/lib/jobs/ingest";
import { normaliseJobHunt } from "@/lib/jobs/settings";
import { emitLeadsCreated } from "@/lib/jobs/events";
import {
  applySearchFilters, dueOnScheduledRun, effectiveMaxAge, queryKeywords, type SearchFilters,
} from "@/lib/jobs/filters";
import type { EmploymentType } from "@/lib/jobs/constants";
import type { LeadDraft, RawLead, SearchQuery, SourceResult } from "@/lib/jobs/types";
import type { CVContent } from "@/types/cv";
import type { Role } from "@/lib/permissions";

const DETAIL_LIMIT = 15;
const DETAIL_CONCURRENCY = 4;
const MIIG_CHECKS = 5;

export type HuntSummary = {
  userId: string;
  searches: number;
  received: number;
  created: number;
  merged: number;
  tracked: number;
  expired: number;
  tooOld: number;
  filtered: number;
  errors: string[];
  createdIds: string[];
  cutShort: boolean;
};

type SearchRow = SearchFilters & {
  _id: { toString(): string };
  location?: string;
  radiusKm?: number;
  remote?: boolean;
  sources?: string[];
  excludeCompanies?: string[];
  excludeAgencies?: boolean;
  employmentTypes?: EmploymentType[];
};

async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (i < items.length) {
      const item = items[i++];
      await fn(item);
    }
  });
  await Promise.all(workers);
}

export async function loadCvForScoring(user: { id: string; role: Role; plan: string }): Promise<CVContent | null> {
  try {
    const res = await resolveGenerationContent({ id: user.id, role: user.role, plan: user.plan }, {});
    return res.ok ? res.content : null;
  } catch {
    return null;
  }
}

/* Only BA hits that are new to this user get a detail call: the list endpoint
   has no description, and fetching one for every repeat would spend the time
   budget on jobs already in the inbox. */
async function enrichBa(userId: string, raws: RawLead[], deadlineAt: number): Promise<void> {
  const ba = raws.filter((r) => r.source === "ba");
  if (!ba.length) return;
  const known = new Set(
    ((await JobLead.find({ userId, source: "ba", externalId: { $in: ba.map((r) => r.externalId) } }, "externalId").lean()) as
      { externalId: string }[]).map((l) => l.externalId),
  );
  const fresh = ba.filter((r) => !known.has(r.externalId)).slice(0, DETAIL_LIMIT);
  let miigChecks = 0;
  await pool(fresh, DETAIL_CONCURRENCY, async (raw) => {
    if (Date.now() > deadlineAt) return;
    const detail = await baDetail(raw.externalId);
    if (!detail) return;
    raw.description = detail.description;
    raw.applyUrl = detail.applyUrl ?? raw.applyUrl;
    raw.deadline = detail.deadline ?? raw.deadline;
    raw.salary = detail.salary || raw.salary;
    if (miigChecks < MIIG_CHECKS && Date.now() < deadlineAt - 5_000) {
      miigChecks++;
      raw.miigUrl = (await miigListing(raw.externalId)) ?? undefined;
    }
  });
}

async function searchSources(sources: string[], q: SearchQuery): Promise<SourceResult[]> {
  return Promise.all([
    sources.includes("ba") ? searchBa(q) : Promise.resolve({ leads: [], errors: [] }),
    sources.includes("adzuna") ? searchAdzuna(q) : Promise.resolve({ leads: [], errors: [] }),
  ]);
}

/* The same posting comes back once per keyword that matches it; keep the
   first copy so it is enriched and counted once. */
function uniqueRaws(raws: RawLead[]): RawLead[] {
  const seen = new Set<string>();
  return raws.filter((r) => {
    const key = `${r.source}:${r.externalId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function runHuntForUser(
  userId: string,
  opts: { deadlineAt?: number; now?: Date; scheduled?: boolean } = {},
): Promise<HuntSummary> {
  const now = opts.now ?? new Date();
  const deadlineAt = opts.deadlineAt ?? Date.now() + 45_000;
  const summary: HuntSummary = {
    userId, searches: 0, received: 0, created: 0, merged: 0, tracked: 0, expired: 0, tooOld: 0, filtered: 0, errors: [], createdIds: [], cutShort: false,
  };

  await dbConnect();
  const user = (await User.findById(userId, "role plan status jobHunt").lean()) as
    | { role: Role; plan: string; status?: string; jobHunt?: unknown }
    | null;
  if (!user || user.status === "paused") return summary;

  const searches = (await JobSearch.find({ userId, active: true }).lean()) as SearchRow[];
  const cv = await loadCvForScoring({ id: userId, role: user.role, plan: user.plan });

  for (const search of searches) {
    if (opts.scheduled && !dueOnScheduledRun(search, now)) continue;
    if (Date.now() > deadlineAt) {
      summary.cutShort = true;
      break;
    }
    summary.searches++;
    const sources = search.sources ?? ["ba", "adzuna"];
    const base: Omit<SearchQuery, "keywords"> = {
      location: search.location ?? "",
      radiusKm: search.radiusKm ?? 25,
      maxAgeDays: effectiveMaxAge(search),
      remote: search.remote === true,
      excludeAgencies: search.excludeAgencies === true,
      employmentTypes: search.employmentTypes ?? [],
    };

    const results: SourceResult[] = [];
    for (const keywords of queryKeywords(search)) {
      if (Date.now() > deadlineAt) {
        summary.cutShort = true;
        break;
      }
      results.push(...(await searchSources(sources, { ...base, keywords })));
    }
    const raws = uniqueRaws(results.flatMap((r) => r.leads));
    const searchErrors = [...new Set(results.flatMap((r) => r.errors))];
    summary.errors.push(...searchErrors);

    await enrichBa(userId, raws, deadlineAt);

    const parsed = raws.map((r) => toLeadDraft(r, now)).filter((d): d is LeadDraft => d !== null);
    const fresh = parsed.filter((d) => withinAge(d.postedAt, base.maxAgeDays, now));
    summary.tooOld += parsed.length - fresh.length;
    const located = fresh
      .filter((d) => !base.remote || d.remote || /remote|home.?office/i.test(`${d.title} ${d.location}`));
    const { kept: drafts, dropped } = applySearchFilters(located, search);
    summary.filtered += dropped;

    const res = await ingestLeads(userId, drafts, {
      searchId: search._id.toString(),
      cv,
      excludeCompanies: search.excludeCompanies,
    });
    summary.received += res.received;
    summary.created += res.created;
    summary.merged += res.merged;
    summary.tracked += res.tracked;
    summary.createdIds.push(...res.createdIds);

    await JobSearch.updateOne(
      { _id: search._id },
      {
        $set: {
          lastRunAt: now,
          lastRunSummary: {
            received: res.received,
            created: res.created,
            tooOld: parsed.length - fresh.length,
            filtered: dropped,
            errors: searchErrors.slice(0, 3),
          },
        },
      },
    );
  }

  summary.expired = await expireLeads(userId, now);
  await emitLeadsCreated(userId, summary.createdIds, "search").catch(() => undefined);
  return summary;
}

/* Least recently served first, so when one 60-second pass cannot reach every
   account, the ones left over go first tomorrow instead of being skipped every
   day. Accounts never served (null) sort ahead of everyone. */
export async function jobHuntEnabledUserIds(): Promise<string[]> {
  await dbConnect();
  const rows = (await User.find({ "jobHunt.enabled": true, status: "active", deletingAt: null }, "_id jobHunt")
    .sort({ jobHuntRunAt: 1, _id: 1 })
    .lean()) as
    { _id: { toString(): string }; jobHunt?: unknown }[];
  return rows.filter((r) => normaliseJobHunt(r.jobHunt).enabled).map((r) => r._id.toString());
}
