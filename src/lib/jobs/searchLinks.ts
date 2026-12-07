/* Search links the owner opens in their own browser; the extension then
   harvests the results page they are looking at. Nothing on the server calls
   these sites. */
export function linkedInSearchUrl(keywords: string, location: string, maxAgeDays: number): string {
  const p = new URLSearchParams({ keywords: keywords.trim() });
  if (location.trim()) p.set("location", location.trim());
  p.set("f_TPR", `r${Math.max(1, Math.round(maxAgeDays)) * 86_400}`);
  return `https://www.linkedin.com/jobs/search/?${p}`;
}

export function xingSearchUrl(keywords: string, location: string): string {
  const p = new URLSearchParams({ keywords: keywords.trim() });
  if (location.trim()) p.set("location", location.trim());
  return `https://www.xing.com/jobs/search?${p}`;
}

export const MAKE_IT_IN_GERMANY_SEARCH = "https://www.make-it-in-germany.com/en/working-in-germany/job-listings";
