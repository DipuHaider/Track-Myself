"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api/client";
import { useJobSearches, type JobSearchRow } from "@/hooks/useJobHunt";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import {
  ADZUNA_COUNTRIES, ADZUNA_COUNTRY_LABELS, EMPLOYMENT_TYPES, EMPLOYMENT_TYPE_LABELS, JOB_SOURCES, JOB_SOURCE_LABELS, POSTING_LANGUAGES, POSTING_LANGUAGE_LABELS,
  SEARCH_ROLES_MAX, SENIORITY_LEVELS, SENIORITY_LABELS, WEEKDAY_LABELS,
  type AdzunaCountry, type EmploymentType, type JobSource, type PostingLanguage, type SearchFrequency, type SeniorityLevel,
} from "@/lib/jobs/constants";
import { WEEKLY_MIN_AGE_DAYS } from "@/lib/jobs/filters";
import { MAKE_IT_IN_GERMANY_SEARCH, linkedInSearchUrl, xingSearchUrl } from "@/lib/jobs/searchLinks";
import Loading from "@/components/shared/Spinner";

type Draft = {
  name: string;
  keywords: string;
  roles: string;
  location: string;
  radiusKm: number;
  remote: boolean;
  sources: JobSource[];
  maxAgeDays: number;
  employmentTypes: EmploymentType[];
  seniority: SeniorityLevel[];
  languages: PostingLanguage[];
  excludeAgencies: boolean;
  skilledOnly: boolean;
  adzunaCountry: AdzunaCountry;
  frequency: SearchFrequency;
  weekday: number;
  excludeCompanies: string;
  extensionUrls: string;
  active: boolean;
};

const EMPTY: Draft = {
  name: "", keywords: "", roles: "", location: "", radiusKm: 25, remote: false, sources: ["ba", "adzuna"],
  maxAgeDays: 3, employmentTypes: [], seniority: [], languages: [], excludeAgencies: false, skilledOnly: false,
  adzunaCountry: "de", frequency: "daily", weekday: 1, excludeCompanies: "", extensionUrls: "", active: true,
};

function toDraft(row: JobSearchRow): Draft {
  return {
    name: row.name,
    keywords: row.keywords,
    roles: (row.roles ?? []).join(", "),
    location: row.location,
    radiusKm: row.radiusKm,
    remote: row.remote,
    sources: row.sources as JobSource[],
    maxAgeDays: row.maxAgeDays,
    employmentTypes: (row.employmentTypes ?? []) as EmploymentType[],
    seniority: (row.seniority ?? []) as SeniorityLevel[],
    languages: (row.languages ?? []) as PostingLanguage[],
    excludeAgencies: row.excludeAgencies === true,
    skilledOnly: row.skilledOnly === true,
    adzunaCountry: (ADZUNA_COUNTRIES as readonly string[]).includes(row.adzunaCountry ?? "") ? (row.adzunaCountry as AdzunaCountry) : "de",
    frequency: row.frequency === "weekly" ? "weekly" : "daily",
    weekday: row.weekday ?? 1,
    excludeCompanies: row.excludeCompanies.join(", "),
    extensionUrls: row.extensionUrls.join("\n"),
    active: row.active,
  };
}

function toBody(d: Draft) {
  return {
    ...d,
    name: d.name.trim() || d.keywords.trim().slice(0, 80),
    roles: d.roles.split(",").map((s) => s.trim()).filter((s) => s.length >= 2).slice(0, SEARCH_ROLES_MAX),
    excludeCompanies: d.excludeCompanies.split(",").map((s) => s.trim()).filter(Boolean),
    extensionUrls: d.extensionUrls.split(/\s+/).map((s) => s.trim()).filter(Boolean),
  };
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function cadenceText(row: JobSearchRow): string {
  if (!row.active) return "";
  return row.frequency === "weekly" ? ` · runs every ${WEEKDAY_LABELS[row.weekday ?? 1]}` : " · runs every morning";
}

function filterText(row: JobSearchRow): string {
  const parts: string[] = [];
  if (row.roles?.length) parts.push(`also ${row.roles.map((r) => `“${r}”`).join(", ")}`);
  if (row.employmentTypes?.length) parts.push(row.employmentTypes.map((t) => EMPLOYMENT_TYPE_LABELS[t as EmploymentType] ?? t).join("/"));
  if (row.seniority?.length) parts.push(row.seniority.map((s) => SENIORITY_LABELS[s as SeniorityLevel]?.split(" ")[0] ?? s).join("/"));
  if (row.languages?.length) parts.push(`${row.languages.map((l) => POSTING_LANGUAGE_LABELS[l as PostingLanguage] ?? l).join("/")} postings`);
  if (row.excludeAgencies) parts.push("no agencies");
  if (row.skilledOnly) parts.push("skilled roles");
  return parts.join(" · ");
}

export default function SavedSearches() {
  const { searches, loading, mutate } = useJobSearches();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const confirm = useConfirm();

  if (loading) return <Loading padded={false} className="py-10" />;

  const remove = async (row: JobSearchRow) => {
    const ok = await confirm({ title: `Delete "${row.name}"?`, message: "Jobs it already found stay in your inbox.", confirmLabel: "Delete", tone: "danger" });
    if (!ok) return;
    try {
      await apiFetch(`/api/user/job-searches/${row._id}`, { method: "DELETE" });
      await mutate();
      toast.success("Search deleted.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete that search.");
    }
  };

  return (
    <div className="space-y-4">
      {(searches ?? []).map((row) =>
        editing === row._id ? (
          <SearchForm
            key={row._id}
            initial={toDraft(row)}
            onCancel={() => setEditing(null)}
            onSave={async (draft) => {
              await apiFetch(`/api/user/job-searches/${row._id}`, { method: "PATCH", json: toBody(draft) });
              await mutate();
              setEditing(null);
              toast.success("Search saved.");
            }}
          />
        ) : (
          <article key={row._id} className="surface rounded-xl border p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-medium">
                  {row.name}
                  {!row.active && <span className="text-muted ml-2 text-xs">(paused)</span>}
                </h3>
                <p className="text-muted text-sm">
                  “{row.keywords}”{row.location ? ` in ${row.location}, ${row.radiusKm} km` : " anywhere in Germany"}
                  {row.remote ? ", remote only" : ""} · posted in the last {row.maxAgeDays} day{row.maxAgeDays === 1 ? "" : "s"}
                  {cadenceText(row)}
                </p>
                {filterText(row) && <p className="text-muted mt-1 text-xs">{filterText(row)}</p>}
                <p className="text-muted mt-1 text-xs">
                  Sources: {row.sources.map((s) => JOB_SOURCE_LABELS[s as JobSource] ?? s).join(", ")}
                  {row.lastRunAt && ` · last run ${new Date(row.lastRunAt).toLocaleString("en-GB")}`}
                  {row.lastRunSummary && ` · ${row.lastRunSummary.created ?? 0} new`}
                  {row.lastRunSummary?.filtered ? ` · ${row.lastRunSummary.filtered} filtered out` : ""}
                </p>
                {row.lastRunSummary?.errors?.length ? <p className="text-warning mt-1 text-xs">{row.lastRunSummary.errors[0]}</p> : null}
                {row.extensionUrls.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs">
                    {row.extensionUrls.map((u) => (
                      <li key={u}>
                        <a href={u} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          Open saved search on {new URL(u).hostname.replace(/^www\./, "")}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditing(row._id)} className="btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs">
                  <Pencil size={13} aria-hidden="true" /> Edit
                </button>
                <button type="button" onClick={() => remove(row)} className="btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs">
                  <Trash2 size={13} aria-hidden="true" /> Delete
                </button>
              </div>
            </div>
          </article>
        ),
      )}

      {editing === "new" ? (
        <SearchForm
          initial={EMPTY}
          onCancel={() => setEditing(null)}
          onSave={async (draft) => {
            await apiFetch("/api/user/job-searches", { method: "POST", json: toBody(draft) });
            await mutate();
            setEditing(null);
            toast.success("Search added. Press Search now in the inbox to run it.");
          }}
        />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className="btn-primary inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm">
          <Plus size={14} aria-hidden="true" /> Add a saved search
        </button>
      )}
    </div>
  );
}

function SearchForm({ initial, onSave, onCancel }: { initial: Draft; onSave: (d: Draft) => Promise<void>; onCancel: () => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [saving, setSaving] = useState(false);
  const id = useId();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (d.keywords.trim().length < 2) {
      toast.error("Add what you are looking for, for example \"Frontend Developer\".");
      return;
    }
    if (!d.sources.length) {
      toast.error("Pick at least one source.");
      return;
    }
    setSaving(true);
    try {
      await onSave(d);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save that search.");
    } finally {
      setSaving(false);
    }
  };

  const applyMakeItInGermany = () => {
    setD((p) => ({
      ...p,
      name: p.name || `Make it in Germany${p.keywords.trim() ? ` – ${p.keywords.trim()}` : ""}`.slice(0, 80),
      sources: ["ba"],
      excludeAgencies: true,
      skilledOnly: true,
      maxAgeDays: Math.max(p.maxAgeDays, 7),
    }));
    toast.success("Make it in Germany settings applied: Bundesagentur listings, no agencies, skilled roles.");
  };

  const addSearchLink = (site: "linkedin" | "xing") => {
    if (d.keywords.trim().length < 2) {
      toast.error("Fill in \"What\" first, then add the link.");
      return;
    }
    const url = site === "linkedin"
      ? linkedInSearchUrl(d.keywords, d.location, d.maxAgeDays)
      : xingSearchUrl(d.keywords, d.location);
    setD((p) => {
      const urls = p.extensionUrls.split(/\s+/).filter(Boolean);
      return {
        ...p,
        extensionUrls: (urls.includes(url) ? urls : [...urls, url]).join("\n"),
        sources: p.sources.includes("extension") ? p.sources : [...p.sources, "extension"],
      };
    });
  };

  return (
    <form onSubmit={submit} className="surface space-y-3 rounded-xl border p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted">Quick start:</span>
        <button type="button" onClick={applyMakeItInGermany} className="btn-secondary rounded-md px-2.5 py-1">
          Make it in Germany
        </button>
        <button type="button" onClick={() => addSearchLink("linkedin")} className="btn-secondary rounded-md px-2.5 py-1">
          + LinkedIn search link
        </button>
        <button type="button" onClick={() => addSearchLink("xing")} className="btn-secondary rounded-md px-2.5 py-1">
          + XING search link
        </button>
        <a href={MAKE_IT_IN_GERMANY_SEARCH} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          Browse Make it in Germany
        </a>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-kw`} className="mb-1 block text-sm font-medium">What</label>
          <input id={`${id}-kw`} className="w-full rounded-md border px-3 py-2 text-sm" value={d.keywords} maxLength={200} required
            placeholder="Frontend Developer" onChange={(e) => set("keywords", e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-name`} className="mb-1 block text-sm font-medium">Name <span className="text-muted font-normal">(optional)</span></label>
          <input id={`${id}-name`} className="w-full rounded-md border px-3 py-2 text-sm" value={d.name} maxLength={80}
            placeholder="Frontend in Hamburg" onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-roles`} className="mb-1 block text-sm font-medium">
            Also search for <span className="text-muted font-normal">(up to {SEARCH_ROLES_MAX} other titles, comma-separated)</span>
          </label>
          <input id={`${id}-roles`} className="w-full rounded-md border px-3 py-2 text-sm" value={d.roles} maxLength={250}
            placeholder="React Developer, Web Developer" onChange={(e) => set("roles", e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-loc`} className="mb-1 block text-sm font-medium">Where</label>
          <input id={`${id}-loc`} className="w-full rounded-md border px-3 py-2 text-sm" value={d.location} maxLength={120}
            placeholder="Hamburg (blank for all of Germany)" onChange={(e) => set("location", e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-radius`} className="mb-1 block text-sm font-medium">Radius (km)</label>
            <input id={`${id}-radius`} type="number" min={0} max={200} className="w-full rounded-md border px-3 py-2 text-sm"
              value={d.radiusKm} onChange={(e) => set("radiusKm", Number(e.target.value) || 0)} />
          </div>
          <div>
            <label htmlFor={`${id}-age`} className="mb-1 block text-sm font-medium">Posted within (days)</label>
            <input id={`${id}-age`} type="number" min={1} max={14} className="w-full rounded-md border px-3 py-2 text-sm"
              value={d.maxAgeDays} onChange={(e) => set("maxAgeDays", Math.min(14, Math.max(1, Number(e.target.value) || 3)))} />
          </div>
        </div>
      </div>

      <fieldset>
        <legend className="mb-1 text-sm font-medium">Sources</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {JOB_SOURCES.map((s) => (
            <label key={s} className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={d.sources.includes(s)}
                onChange={() => set("sources", d.sources.includes(s) ? d.sources.filter((x) => x !== s) : [...d.sources, s])}
              />
              {JOB_SOURCE_LABELS[s]}
            </label>
          ))}
        </div>
      </fieldset>

      {d.sources.includes("adzuna") && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor={`${id}-country`} className="font-medium">Adzuna country</label>
          <select id={`${id}-country`} className="rounded-md border px-2 py-1.5 text-sm" value={d.adzunaCountry}
            onChange={(e) => set("adzunaCountry", e.target.value as AdzunaCountry)}>
            {ADZUNA_COUNTRIES.map((c) => <option key={c} value={c}>{ADZUNA_COUNTRY_LABELS[c]}</option>)}
          </select>
          <span className="text-muted text-xs">The Bundesagentur and Arbeitnow cover Germany only.</span>
        </div>
      )}

      <label className="inline-flex items-center gap-2 text-sm">
        <input type="checkbox" checked={d.remote} onChange={(e) => set("remote", e.target.checked)} />
        Remote or home office only
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <fieldset>
          <legend className="mb-1 text-sm font-medium">Hours</legend>
          <div className="space-y-1 text-sm">
            {EMPLOYMENT_TYPES.map((t) => (
              <label key={t} className="flex items-center gap-2">
                <input type="checkbox" checked={d.employmentTypes.includes(t)} onChange={() => set("employmentTypes", toggle(d.employmentTypes, t))} />
                {EMPLOYMENT_TYPE_LABELS[t]}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-sm font-medium">Level</legend>
          <div className="space-y-1 text-sm">
            {SENIORITY_LEVELS.map((s) => (
              <label key={s} className="flex items-center gap-2">
                <input type="checkbox" checked={d.seniority.includes(s)} onChange={() => set("seniority", toggle(d.seniority, s))} />
                {SENIORITY_LABELS[s]}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-sm font-medium">Posting language</legend>
          <div className="space-y-1 text-sm">
            {POSTING_LANGUAGES.map((l) => (
              <label key={l} className="flex items-center gap-2">
                <input type="checkbox" checked={d.languages.includes(l)} onChange={() => set("languages", toggle(d.languages, l))} />
                {POSTING_LANGUAGE_LABELS[l]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="text-muted text-xs">
        Leave a group empty to keep everything. Level is read from the job title; language from the description, and
        postings too short to tell are kept.
      </p>

      <div className="flex flex-col gap-1 text-sm">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={d.excludeAgencies} onChange={(e) => set("excludeAgencies", e.target.checked)} />
          Skip temp agencies and private recruiters <span className="text-muted text-xs">(Bundesagentur)</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={d.skilledOnly} onChange={(e) => set("skilledOnly", e.target.checked)} />
          Skilled roles only <span className="text-muted text-xs">(skips helper and temp-help titles)</span>
        </label>
      </div>

      <div>
        <label htmlFor={`${id}-urls`} className="mb-1 block text-sm font-medium">Saved searches on LinkedIn, XING or StepStone</label>
        <textarea id={`${id}-urls`} rows={3} className="w-full rounded-md border px-3 py-2 text-sm" value={d.extensionUrls}
          aria-describedby={`${id}-urls-hint`} placeholder="https://www.linkedin.com/jobs/search/?keywords=…&f_TPR=r259200"
          onChange={(e) => set("extensionUrls", e.target.value)} />
        <p id={`${id}-urls-hint`} className="text-muted mt-1 text-xs">
          One link per line. Open one while signed in and press &quot;Send to TrackMyself&quot; in the extension to bring its
          results into your inbox. Nothing runs on those sites without you.
        </p>
      </div>

      <div>
        <label htmlFor={`${id}-ex`} className="mb-1 block text-sm font-medium">Skip these companies</label>
        <input id={`${id}-ex`} className="w-full rounded-md border px-3 py-2 text-sm" value={d.excludeCompanies}
          placeholder="Comma-separated" onChange={(e) => set("excludeCompanies", e.target.value)} />
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={d.active} onChange={(e) => set("active", e.target.checked)} />
          Run automatically
        </label>
        <label className="sr-only" htmlFor={`${id}-freq`}>How often</label>
        <select id={`${id}-freq`} className="rounded-md border px-2 py-1.5 text-sm" value={d.frequency} disabled={!d.active}
          onChange={(e) => set("frequency", e.target.value === "weekly" ? "weekly" : "daily")}>
          <option value="daily">every morning</option>
          <option value="weekly">once a week</option>
        </select>
        {d.frequency === "weekly" && (
          <>
            <label className="sr-only" htmlFor={`${id}-day`}>Day of the week</label>
            <select id={`${id}-day`} className="rounded-md border px-2 py-1.5 text-sm" value={d.weekday} disabled={!d.active}
              onChange={(e) => set("weekday", Number(e.target.value))}>
              {WEEKDAY_LABELS.map((label, i) => <option key={label} value={i}>on {label}</option>)}
            </select>
          </>
        )}
      </div>
      {d.frequency === "weekly" && (
        <p className="text-muted text-xs">
          A weekly search looks back at least {WEEKLY_MIN_AGE_DAYS} days. &quot;Search now&quot; still runs it any day.
        </p>
      )}

      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="btn-primary inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm">
          {saving && <Loader2 size={14} className="animate-spin" aria-hidden="true" />} Save search
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary rounded-md px-4 py-2 text-sm">Cancel</button>
      </div>
    </form>
  );
}
