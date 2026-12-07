import type { CVContent } from "@/types/cv";

export function yearsOfExperience(c: Pick<CVContent, "experience">, now = new Date()): number {
  const years = (c.experience ?? []).flatMap((e) => ((e.dates ?? "").match(/\b(19|20)\d{2}\b/g) ?? []).map(Number));
  if (!years.length) return 0;
  return Math.max(0, now.getFullYear() - Math.min(...years));
}
