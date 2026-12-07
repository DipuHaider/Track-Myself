import { describe, expect, it } from "vitest";
import { extractJobPosting, importJobFromUrl } from "./urlImport";
import { parsePastedPosting } from "./pastedPosting";

const ldPage = (ld: unknown) => `<!doctype html><html><head><title>Careers</title>
<script type="application/ld+json">${JSON.stringify(ld)}</script></head><body>…</body></html>`;

describe("extractJobPosting", () => {
  it("reads a schema.org JobPosting, also inside @graph", () => {
    const job = extractJobPosting(ldPage({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Organization", name: "Ignore me" },
        {
          "@type": "JobPosting",
          title: "Frontend Developer (m/w/d)",
          hiringOrganization: { "@type": "Organization", name: "Beispiel GmbH" },
          jobLocation: [{ "@type": "Place", address: { addressLocality: "Hamburg", addressCountry: "DE" } }],
          description: "<p>Build <b>React</b> apps.</p>",
          datePosted: "2026-12-01",
          validThrough: "2026-12-31T23:59:00Z",
          employmentType: ["FULL_TIME"],
          baseSalary: { currency: "EUR", value: { minValue: 55000, maxValue: 65000, unitText: "YEAR" } },
        },
      ],
    }), "https://jobs.example.com/frontend");
    expect(job).toMatchObject({
      jobTitle: "Frontend Developer (m/w/d)",
      companyName: "Beispiel GmbH",
      location: "Hamburg, DE",
      jobDescription: "Build React apps.",
      employmentType: "FULL_TIME",
      source: "json-ld",
      platform: "Company Website",
    });
    expect(job?.salary).toBe("EUR 55.000 – 65.000 / year");
    expect(job?.deadline?.slice(0, 10)).toBe("2026-12-31");
  });

  it("skips broken JSON and falls back to the page title", () => {
    const html = `<html><head><script type="application/ld+json">{not json</script>
      <meta property="og:title" content="Data Analyst – Acme"><meta property="og:site_name" content="Acme Careers"></head></html>`;
    expect(extractJobPosting(html, "https://acme.example/jobs/1")).toMatchObject({
      jobTitle: "Data Analyst – Acme", companyName: "Acme Careers", source: "page-title",
    });
    expect(extractJobPosting("<html></html>", "https://x.example")).toBeNull();
  });
});

describe("importJobFromUrl guards", () => {
  it("refuses non-https, IP hosts and local names before any fetch", async () => {
    expect((await importJobFromUrl("http://jobs.example.com/1")).ok).toBe(false);
    expect((await importJobFromUrl("https://127.0.0.1/admin")).ok).toBe(false);
    expect((await importJobFromUrl("https://localhost/jobs")).ok).toBe(false);
    expect((await importJobFromUrl("not a url")).ok).toBe(false);
  });
});

describe("parsePastedPosting", () => {
  it("reads a copied job-board header", () => {
    expect(parsePastedPosting("Frontend Developer\nBeispiel GmbH · Hamburg, Germany (Hybrid)\n\nAbout the job\nWe build things."))
      .toEqual({ jobTitle: "Frontend Developer", companyName: "Beispiel GmbH", location: "Hamburg, Germany" });
  });

  it("prefers plain labels, in English or German", () => {
    expect(parsePastedPosting("Stellenbezeichnung: Softwareentwickler\nUnternehmen: Muster AG\nArbeitsort: Köln\nDu arbeitest mit uns."))
      .toEqual({ jobTitle: "Softwareentwickler", companyName: "Muster AG", location: "Köln" });
  });

  it("splits 'Role at Company' and leaves unsure fields empty", () => {
    expect(parsePastedPosting("Backend Engineer at Acme Labs\nWe are hiring.")).toEqual({
      jobTitle: "Backend Engineer", companyName: "Acme Labs", location: "",
    });
    expect(parsePastedPosting("We are looking for someone great to join our team.")).toEqual({
      jobTitle: "", companyName: "", location: "",
    });
  });
});
