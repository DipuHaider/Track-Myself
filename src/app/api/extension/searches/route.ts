export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { withCors } from "@/lib/extensionCors";
import { getExtensionHuntUser } from "@/lib/extensionAuth";
import dbConnect from "@/lib/db";
import JobSearch from "@/models/JobSearch";

const BROWSER_SITES = /(^|\.)(linkedin\.com|xing\.com|stepstone\.de|indeed\.com)$/i;
const MAX_URLS = 10;

export async function OPTIONS(req: Request) {
  return withCors(req, new NextResponse(null, { status: 204 }));
}

/* The saved LinkedIn/XING/StepStone/Indeed search links of the owner's active
   searches, for the popup's "Run my saved searches". */
export async function GET(req: Request) {
  return withCors(req, await list(req));
}

async function list(req: Request) {
  const user = await getExtensionHuntUser(req);
  if ("error" in user) return NextResponse.json({ error: user.error }, { status: user.status });
  await dbConnect();
  const rows = (await JobSearch.find({ userId: user.id, active: true }, "extensionUrls").sort({ createdAt: 1 }).lean()) as
    { extensionUrls?: string[] }[];
  const urls: string[] = [];
  for (const raw of rows.flatMap((r) => r.extensionUrls ?? [])) {
    try {
      const u = new URL(raw);
      if (u.protocol !== "https:" || !BROWSER_SITES.test(u.hostname) || urls.includes(u.toString())) continue;
      urls.push(u.toString());
    } catch {
      continue;
    }
    if (urls.length >= MAX_URLS) break;
  }
  return NextResponse.json({ urls });
}
