import { afterEach, describe, expect, it, vi } from "vitest";
import baList from "./__fixtures__/ba-list.json";
import baDetailJson from "./__fixtures__/ba-detail.json";
import adzunaJson from "./__fixtures__/adzuna.json";
import { baSearchParams, detailUrl, miigJobUrl, miigListing, parseBaDetail, parseBaList } from "./ba";
import { parseAdzuna } from "./adzuna";

describe("Bundesagentur search parameters", () => {
  const base = { keywords: "Frontend", location: "", radiusKm: 25, maxAgeDays: 7, remote: false };

  it("keeps the plain search unchanged", () => {
    const p = baSearchParams(base);
    expect(p.get("was")).toBe("Frontend");
    expect(p.get("angebotsart")).toBe("1");
    expect(p.has("zeitarbeit")).toBe(false);
    expect(p.has("pav")).toBe(false);
    expect(p.has("arbeitszeit")).toBe(false);
    expect(p.has("wo")).toBe(false);
  });

  it("drops agencies and private placement for the Make it in Germany preset", () => {
    const p = baSearchParams({ ...base, excludeAgencies: true });
    expect(p.get("zeitarbeit")).toBe("false");
    expect(p.get("pav")).toBe("false");
  });

  it("maps hours to arbeitszeit codes", () => {
    const p = baSearchParams({ ...base, location: "Hamburg", employmentTypes: ["fulltime", "parttime", "fulltime"] });
    expect(p.get("arbeitszeit")).toBe("vz;tz");
    expect(p.get("wo")).toBe("Hamburg");
    expect(p.get("umkreis")).toBe("25");
  });
});

describe("Make it in Germany link check", () => {
  const ref = "10001-1003306737-S";
  const reply = (status: number, body: string) => vi.fn(async () => new Response(body, { status }));

  afterEach(() => vi.unstubAllGlobals());

  it("keeps the link only when the page names the reference", async () => {
    vi.stubGlobal("fetch", reply(200, `<h1>Job</h1><span>Ref ${ref}</span>`));
    expect(await miigListing(ref)).toBe(miigJobUrl(ref));
    vi.stubGlobal("fetch", reply(200, "<h1>Sorry, this job is no longer listed</h1>"));
    expect(await miigListing(ref)).toBeNull();
    vi.stubGlobal("fetch", reply(404, ref));
    expect(await miigListing(ref)).toBeNull();
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await miigListing(ref)).toBeNull();
  });
});

describe("Bundesagentur parser", () => {
  it("reads the v6 list shape", () => {
    const leads = parseBaList(baList);
    expect(leads).toHaveLength(2);
    expect(leads[0]).toMatchObject({
      source: "ba",
      externalId: "10001-1003306737-S",
      company: "ADS Allg Deutsche Steuerberatung mbH",
      location: "Hamburg, Germany",
      url: detailUrl("10001-1003306737-S"),
      remote: true,
    });
    expect(leads[0].postedAt?.toISOString().slice(0, 10)).toBe("2026-10-06");
    expect(leads[1].applyUrl).toContain("finest-jobs.com");
  });

  it("reads the detail shape", () => {
    const d = parseBaDetail(baDetailJson);
    expect(d.description?.length ?? 0).toBeGreaterThan(50);
    expect(d.applyUrl).toContain("finest-jobs.com");
  });

  it("tolerates garbage", () => {
    expect(parseBaList(null)).toEqual([]);
    expect(parseBaList({ ergebnisliste: [{ titel: "x" }] })).toEqual([]);
  });
});

describe("Adzuna parser", () => {
  it("parses results, strips markup, hides predicted salaries", () => {
    const leads = parseAdzuna(adzunaJson);
    expect(leads).toHaveLength(2);
    expect(leads[0].title).toBe("Frontend Developer (m/w/d)");
    expect(leads[0].salary).toContain("–");
    expect(leads[1].salary).toBe("");
  });
});
