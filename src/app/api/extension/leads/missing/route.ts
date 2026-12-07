export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { withCors } from "@/lib/extensionCors";
import { getExtensionHuntUser } from "@/lib/extensionAuth";
import dbConnect from "@/lib/db";
import JobLead from "@/models/JobLead";
import { OPEN_LEAD_STATUSES } from "@/lib/jobs/constants";

const KEY = /^(linkedin|xing|stepstone|indeed):/;

export async function OPTIONS(req: Request) {
  return withCors(req, new NextResponse(null, { status: 204 }));
}

/* Posting keys of open leads from the four browser sites that still have no
   description. The extension sends a job page's text only when its key is
   on this list. */
export async function GET(req: Request) {
  return withCors(req, await list(req));
}

async function list(req: Request) {
  const user = await getExtensionHuntUser(req);
  if ("error" in user) return NextResponse.json({ error: user.error }, { status: user.status });
  await dbConnect();
  const rows = (await JobLead.find(
    { userId: user.id, status: { $in: OPEN_LEAD_STATUSES }, description: { $in: ["", null] }, identity: { $regex: KEY } },
    "identity",
  ).sort({ firstSeenAt: -1 }).limit(500).lean()) as { identity?: string }[];
  return NextResponse.json({ keys: rows.map((r) => r.identity).filter(Boolean) });
}
