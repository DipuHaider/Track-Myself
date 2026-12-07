export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { z } from "zod";
import { withCors } from "@/lib/extensionCors";
import { getExtensionHuntUser } from "@/lib/extensionAuth";
import { checkRateLimitDb } from "@/lib/rateLimitStore";
import { tooMany } from "@/lib/api/respond";
import { ingestLeads } from "@/lib/jobs/ingest";
import { loadCvForScoring } from "@/lib/jobs/hunt";
import { draftsFromInput, ingestLeadSchema } from "@/lib/jobs/ingestApi";

const schema = z.object({
  site: z.enum(["linkedin", "xing", "stepstone", "indeed"]),
  lead: ingestLeadSchema,
});

export async function OPTIONS(req: Request) {
  return withCors(req, new NextResponse(null, { status: 204 }));
}

/* The owner opened a posting that is already in their inbox without a
   description. This only ever fills in an existing lead (and re-scores it);
   it never creates one, so browsing a job page adds nothing new. */
export async function POST(req: Request) {
  return withCors(req, await handle(req));
}

async function handle(req: Request) {
  const user = await getExtensionHuntUser(req);
  if ("error" in user) return NextResponse.json({ error: user.error }, { status: user.status });

  const gate = await checkRateLimitDb({ key: `ext-enrich:user:${user.id}`, limit: 120, windowMs: 60 * 60 * 1000 });
  if (!gate.ok) return tooMany(gate);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid lead" }, { status: 400 });

  const drafts = draftsFromInput(parsed.data.site, [parsed.data.lead]);
  if (!drafts.length) return NextResponse.json({ updated: 0 });
  const cv = await loadCvForScoring(user);
  const res = await ingestLeads(user.id, drafts, { cv, mergeOnly: true });
  return NextResponse.json({ updated: res.merged });
}
