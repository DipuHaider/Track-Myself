import { Hourglass } from "lucide-react";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/jobs/constants";

const DAY = 86_400_000;

export function FitChip({ score, mode }: { score: number | null; mode?: string }) {
  if (score == null) return <span className="fit-chip fit-low" title="No CV to compare against yet">Fit —</span>;
  const tone = score >= 65 ? "fit-high" : score >= 40 ? "fit-mid" : "fit-low";
  const how = mode === "ai"
    ? "word match between your CV and the posting; gaps from the AI gap check"
    : "word match between your CV and the posting";
  return (
    <span className={`fit-chip ${tone}`} title={`Fit ${score}/100, from a ${how}. Not a judgement of ability.`}>
      Fit {score}
    </span>
  );
}

const CRITERION_LABELS: Record<string, string> = {
  skills: "Skills and keywords",
  title: "Job title",
  seniority: "Level",
  language: "Posting language",
  location: "Location",
};

export function FitBreakdown({
  breakdown, matched, mode,
}: {
  breakdown: { key: string; points: number; max: number; note: string }[];
  matched?: string[];
  mode?: string;
}) {
  if (!breakdown.length) return null;
  return (
    <details className="text-xs">
      <summary className="text-muted cursor-pointer select-none">Why this score</summary>
      <ul className="mt-2 space-y-1">
        {breakdown.map((c) => (
          <li key={c.key} className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-medium">{CRITERION_LABELS[c.key] ?? c.key}</span>
            <span className="font-mono">{c.points}/{c.max}</span>
            <span className="text-muted">{c.note}</span>
          </li>
        ))}
      </ul>
      {matched && matched.length > 0 && (
        <p className="text-muted mt-2">In your CV: {matched.slice(0, 12).join(", ")}</p>
      )}
      <p className="text-muted mt-2">
        Word matching between your CV and the posting, rescaled over the parts that could be judged. Not a judgement
        of ability.{mode === "ai" ? " The gap list comes from the AI gap check run during preparation." : ""}
      </p>
    </details>
  );
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`lead-status lead-status-${status}`}>{LEAD_STATUS_LABELS[status]}</span>;
}

export function daysUntil(iso: string | null, now = Date.now()): number | null {
  if (!iso) return null;
  const end = new Date(iso);
  const startToday = new Date(new Date(now).toDateString()).getTime();
  const endDay = new Date(end.toDateString()).getTime();
  return Math.round((endDay - startToday) / DAY);
}

export function DeadlineBadge({ deadline }: { deadline: string | null }) {
  const days = daysUntil(deadline);
  if (days == null) return null;
  const label = days < 0 ? "Closed" : days === 0 ? "Closes today" : days === 1 ? "Closes tomorrow" : `Closes in ${days} days`;
  const tone = days < 0 ? "text-muted" : days <= 3 ? "text-warning" : "text-muted";
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${tone}`} title={new Date(deadline!).toLocaleDateString("en-GB")}>
      <Hourglass size={12} aria-hidden="true" />
      {label}
    </span>
  );
}

export function postedLabel(postedAt: string | null, text?: string): string {
  if (!postedAt) return text || "Posting date unknown";
  const days = Math.max(0, Math.floor((Date.now() - new Date(postedAt).getTime()) / DAY));
  return days === 0 ? "Posted today" : days === 1 ? "Posted yesterday" : `Posted ${days} days ago`;
}
