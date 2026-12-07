export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireJobHuntAuth } from "@/lib/jobs/access";
import { checkRateLimitDb } from "@/lib/rateLimitStore";
import { badRequest, tooMany } from "@/lib/api/respond";
import { importJobFromUrl } from "@/lib/jobs/urlImport";

const schema = z.object({ url: z.string().trim().min(8).max(2000) });

/* Reads a job page and returns what it found for the application form to
   prefill. Nothing is saved here: the person checks the fields and saves. */
export async function POST(req: Request) {
  const auth = await requireJobHuntAuth();
  if (auth instanceof NextResponse) return auth;

  const gate = await checkRateLimitDb({ key: `job-import:user:${auth.id}`, limit: 30, windowMs: 60 * 60 * 1000 });
  if (!gate.ok) return tooMany(gate, "Thirty imports an hour.");

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Paste the full link to the job posting.");

  const res = await importJobFromUrl(parsed.data.url);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 422 });
  return NextResponse.json(res.job);
}
