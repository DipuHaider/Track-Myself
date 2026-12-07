import dbConnect from "@/lib/db";
import JobLead from "@/models/JobLead";
import User from "@/models/User";
import { OPEN_LEAD_STATUSES } from "@/lib/jobs/constants";
import { fitFields } from "@/lib/jobs/ingest";
import { loadCvForScoring } from "@/lib/jobs/hunt";
import { JOB_HUNT_DEFAULTS } from "@/lib/jobs/settings";
import type { Role } from "@/lib/permissions";

type LeadRow = {
  _id: unknown;
  title?: string;
  description?: string;
  city?: string;
  country?: string;
  remote?: boolean;
  fitMode?: string;
  fitScore?: number | null;
};

/* Moves open leads to the five-criterion score. Leads whose gaps came from the
   AI check keep those gaps; only the score, its breakdown and the level and
   language tags change. The before/after numbers show how many leads clear
   the default auto-prepare floor under each scale. */
export async function rescoreOpenLeads() {
  await dbConnect();
  const floor = JOB_HUNT_DEFAULTS.minFitForAutoPrepare;
  const userIds = (await JobLead.distinct("userId", { status: { $in: OPEN_LEAD_STATUSES } })) as unknown[];

  let users = 0;
  let rescored = 0;
  let withoutCv = 0;
  let sumBefore = 0;
  let sumAfter = 0;
  let scoredBefore = 0;
  let passBefore = 0;
  let passAfter = 0;

  for (const userId of userIds) {
    const user = (await User.findById(userId, "role plan").lean()) as { role: Role; plan: string } | null;
    if (!user) continue;
    users++;
    const cv = await loadCvForScoring({ id: String(userId), role: user.role, plan: user.plan });
    const leads = (await JobLead.find(
      { userId, status: { $in: OPEN_LEAD_STATUSES } },
      "title description city country remote fitMode fitScore",
    ).lean()) as LeadRow[];

    for (const lead of leads) {
      const fields = fitFields(cv, {
        title: lead.title ?? "",
        description: lead.description ?? "",
        city: lead.city,
        country: lead.country,
        remote: lead.remote === true,
      });
      const set: Record<string, unknown> = { language: fields.language, seniority: fields.seniority };
      if (cv) {
        set.fitScore = fields.fitScore;
        set.fitBreakdown = fields.fitBreakdown;
        set.fitMatched = fields.fitMatched;
        if (lead.fitMode !== "ai") {
          set.fitMode = fields.fitMode;
          set.fitGaps = fields.fitGaps;
        }
        if (typeof lead.fitScore === "number") {
          scoredBefore++;
          sumBefore += lead.fitScore;
          if (lead.fitScore >= floor) passBefore++;
        }
        sumAfter += fields.fitScore ?? 0;
        if ((fields.fitScore ?? 0) >= floor) passAfter++;
        rescored++;
      } else {
        withoutCv++;
      }
      await JobLead.updateOne({ _id: lead._id }, { $set: set });
    }
  }

  return {
    users,
    rescored,
    taggedWithoutCv: withoutCv,
    averageBefore: scoredBefore ? Math.round(sumBefore / scoredBefore) : 0,
    averageAfter: rescored ? Math.round(sumAfter / rescored) : 0,
    autoPrepareFloor: floor,
    passingFloorBefore: passBefore,
    passingFloorAfter: passAfter,
  };
}
