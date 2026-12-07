import { describe, expect, it } from "vitest";
import { filterArbeitnow, parseArbeitnow } from "./arbeitnow";
import { parseGreenhouse, parseLever, validBoardSlug } from "./companyBoards";
import { adzunaCountry, parseAdzuna } from "./adzuna";
import { boardSlug, normaliseJobHunt } from "../settings";
import { matchBoardPostings } from "../hunt";
import { toLeadDraft } from "../normalise";
import type { LeadDraft } from "../types";

/* Shapes follow the providers' public documentation; the workstation that
   wrote them could not reach the live APIs, so they are re-checked after
   deploy (tracker P1-13). */
const arbeitnowPayload = {
  data: [
    {
      slug: "frontend-developer-react-berlin-123", company_name: "Beispiel GmbH", title: "Frontend Developer (React)",
      description: "<p>We build things.</p>", remote: false, url: "https://www.arbeitnow.com/jobs/companies/beispiel/frontend-developer-react-berlin-123",
      tags: ["React", "TypeScript"], job_types: ["full time"], location: "Berlin", created_at: 1765000000,
    },
    { slug: "x", company_name: "", title: "Missing company", url: "https://example.com" },
    {
      slug: "data-analyst-remote-9", company_name: "Remote AG", title: "Data Analyst", description: "", remote: true,
      url: "https://www.arbeitnow.com/jobs/companies/remote/data-analyst-remote-9", tags: [], job_types: [], location: "Munich", created_at: 1765000000,
    },
  ],
  links: {}, meta: {},
};

const greenhousePayload = {
  jobs: [
    {
      id: 4012345, title: "Senior Backend Engineer", updated_at: "2026-12-01T10:00:00-05:00",
      location: { name: "Berlin, Germany" }, absolute_url: "https://boards.greenhouse.io/acme/jobs/4012345",
      content: "&lt;p&gt;Go and Kubernetes &amp;amp; more&lt;/p&gt;",
    },
    { id: 2, title: "", absolute_url: "https://boards.greenhouse.io/acme/jobs/2" },
  ],
  meta: { total: 2 },
};

const leverPayload = [
  {
    id: "a1b2c3", text: "Frontend Engineer", createdAt: 1764800000000,
    categories: { location: "Remote - Europe", commitment: "Full-time", team: "Web" },
    descriptionPlain: "Build our web app.", lists: [{ text: "Requirements", content: "<li>React</li>" }],
    hostedUrl: "https://jobs.lever.co/acme/a1b2c3", applyUrl: "https://jobs.lever.co/acme/a1b2c3/apply", workplaceType: "remote",
  },
];

describe("Arbeitnow", () => {
  it("parses the job-board list and filters it locally by title, tags and place", () => {
    const all = parseArbeitnow(arbeitnowPayload);
    expect(all).toHaveLength(2);
    expect(all[0]).toMatchObject({ source: "arbeitnow", externalId: "frontend-developer-react-berlin-123", company: "Beispiel GmbH" });
    expect(all[0].postedAt?.getTime()).toBe(1765000000 * 1000);
    const q = { keywords: "React Developer", location: "Berlin", radiusKm: 25, maxAgeDays: 7, remote: false };
    expect(filterArbeitnow(all, q).map((l) => l.title)).toEqual(["Frontend Developer (React)"]);
    expect(filterArbeitnow(all, { ...q, keywords: "Data Analyst" }).map((l) => l.title)).toEqual(["Data Analyst"]);
    expect("tags" in filterArbeitnow(all, q)[0]).toBe(false);
  });
});

describe("company boards", () => {
  it("parses Greenhouse and decodes its escaped content", () => {
    const leads = parseGreenhouse(greenhousePayload, "Acme");
    expect(leads).toHaveLength(1);
    expect(leads[0]).toMatchObject({ source: "greenhouse", externalId: "Acme:4012345", location: "Berlin, Germany" });
    expect(leads[0].description).toBe("<p>Go and Kubernetes &amp; more</p>");
  });

  it("parses Lever with its lists and remote flag", () => {
    const leads = parseLever(leverPayload, "Acme");
    expect(leads[0]).toMatchObject({ source: "lever", title: "Frontend Engineer", remote: true, applyUrl: "https://jobs.lever.co/acme/a1b2c3/apply" });
    expect(leads[0].description).toContain("Requirements");
    expect(parseLever({ not: "an array" }, "Acme")).toEqual([]);
  });

  it("accepts board links or names and rejects anything else", () => {
    expect(boardSlug("https://boards.greenhouse.io/n26")).toBe("n26");
    expect(boardSlug("jobs.lever.co/Acme-Labs/abc")).toBe("acme-labs");
    expect(boardSlug("n26")).toBe("n26");
    expect(boardSlug("../etc/passwd")).toBe("");
    expect(validBoardSlug("Acme")).toBe(false);
    const s = normaliseJobHunt({ companyBoards: [
      { provider: "greenhouse", slug: "https://boards.greenhouse.io/n26" },
      { provider: "greenhouse", slug: "n26" },
      { provider: "workday", slug: "acme" },
      { provider: "lever", slug: "acme", label: "Acme" },
    ] });
    expect(s.companyBoards).toEqual([
      { provider: "greenhouse", slug: "n26", label: "" },
      { provider: "lever", slug: "acme", label: "Acme" },
    ]);
  });

  it("keeps only postings whose title matches an active search", () => {
    const now = new Date("2026-12-07T00:00:00Z");
    const drafts = [...parseGreenhouse(greenhousePayload, "Acme"), ...parseLever(leverPayload, "Acme")]
      .map((r) => toLeadDraft(r, now))
      .filter((d): d is LeadDraft => d !== null);
    const matched = matchBoardPostings(drafts, [
      { _id: { toString: () => "s1" }, keywords: "Frontend Engineer" },
      { _id: { toString: () => "s2" }, keywords: "Backend", remote: true },
    ]);
    expect(matched.get("s1")?.map((d) => d.title)).toEqual(["Frontend Engineer"]);
    expect(matched.has("s2")).toBe(false);
  });
});

describe("Adzuna countries", () => {
  it("falls back to Germany and prices in the country's currency", () => {
    expect(adzunaCountry("gb")).toBe("gb");
    expect(adzunaCountry("xx")).toBe("de");
    const leads = parseAdzuna({ results: [{ id: 1, title: "Dev", company: { display_name: "Co" }, redirect_url: "https://adzuna.co.uk/x", salary_min: 50000, salary_max: 60000 }] }, "gb");
    expect(leads[0].salary).toContain("£");
  });
});
