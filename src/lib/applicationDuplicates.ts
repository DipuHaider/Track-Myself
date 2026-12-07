import Application from "@/models/Application";
import { findDuplicateOf, type DuplicateKind } from "@/lib/applicationFlags";

type Row = {
  _id: unknown;
  companyName: string;
  jobTitle: string;
  appliedDate?: Date | null;
  applicationStatus?: string;
  jobPostUrl?: string;
  additionalJobPostUrls?: string[];
};

export type ExistingDuplicate = {
  _id: unknown;
  companyName: string;
  jobTitle: string;
  appliedDate: Date | null;
  applicationStatus: string;
  kind: DuplicateKind;
};

export async function findExistingApplication(
  userId: string,
  candidate: { companyName?: string; jobTitle?: string; jobPostUrl?: string },
): Promise<ExistingDuplicate | null> {
  const rows = (await Application.find(
    { userId },
    "_id companyName jobTitle appliedDate applicationStatus jobPostUrl additionalJobPostUrls",
  ).lean()) as Row[];
  const hit = findDuplicateOf(candidate, rows);
  if (!hit) return null;
  return {
    _id: hit.row._id,
    companyName: hit.row.companyName,
    jobTitle: hit.row.jobTitle,
    appliedDate: hit.row.appliedDate ?? null,
    applicationStatus: hit.row.applicationStatus ?? "",
    kind: hit.kind,
  };
}
