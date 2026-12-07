import { describe, expect, it } from "vitest";
import {
  applySearchFilters, dueOnScheduledRun, effectiveMaxAge, looksUnskilled, postingLanguage, queryKeywords, seniorityOf,
} from "./filters";
import type { LeadDraft } from "./types";

function draft(title: string, description = ""): LeadDraft {
  return { title, description } as LeadDraft;
}

const DE_TEXT =
  "Wir suchen für unser Team in Hamburg eine Entwicklerin oder einen Entwickler. Du arbeitest mit uns an der Plattform und bist " +
  "für die Weiterentwicklung der Frontend-Architektur zuständig. Sie haben Erfahrung mit React und sind sich nicht zu schade, " +
  "auch über den Tellerrand zu schauen. Das bieten wir: ein Team, das sich auf dich freut.";
const EN_TEXT =
  "We are looking for a frontend engineer to join our team. You will work with the product team on the platform and you are " +
  "responsible for the architecture of our web app. This is a hybrid role and we will support your growth from day one.";

describe("queryKeywords", () => {
  it("adds up to two alternative titles and drops repeats", () => {
    expect(queryKeywords({ keywords: "Frontend", roles: ["frontend", "React Developer", "Web Developer", "Extra"] }))
      .toEqual(["Frontend", "React Developer", "Web Developer"]);
    expect(queryKeywords({ keywords: "Data Analyst", roles: [" ", "x"] })).toEqual(["Data Analyst"]);
  });
});

describe("cadence", () => {
  const monday = new Date("2026-12-07T05:00:00Z");
  const tuesday = new Date("2026-12-08T05:00:00Z");

  it("runs daily searches every day and weekly ones on their weekday", () => {
    expect(dueOnScheduledRun({ frequency: "daily" }, tuesday)).toBe(true);
    expect(dueOnScheduledRun({}, tuesday)).toBe(true);
    expect(dueOnScheduledRun({ frequency: "weekly", weekday: 1 }, monday)).toBe(true);
    expect(dueOnScheduledRun({ frequency: "weekly", weekday: 1 }, tuesday)).toBe(false);
  });

  it("makes a weekly search look back at least a week", () => {
    expect(effectiveMaxAge({ frequency: "weekly", maxAgeDays: 3 })).toBe(7);
    expect(effectiveMaxAge({ frequency: "weekly", maxAgeDays: 14 })).toBe(14);
    expect(effectiveMaxAge({ frequency: "daily", maxAgeDays: 3 })).toBe(3);
  });
});

describe("seniorityOf", () => {
  it("reads the level from the title", () => {
    expect(seniorityOf("Senior Frontend Developer (m/w/d)")).toBe("senior");
    expect(seniorityOf("Teamleiter Softwareentwicklung")).toBe("lead");
    expect(seniorityOf("Lead Engineer")).toBe("lead");
    expect(seniorityOf("Werkstudent Data Science")).toBe("junior");
    expect(seniorityOf("Junior Backend Developer")).toBe("junior");
    expect(seniorityOf("Frontend Developer")).toBe("mid");
  });
});

describe("postingLanguage", () => {
  it("tells German from English and stays unsure on short or mixed text", () => {
    expect(postingLanguage(DE_TEXT)).toBe("de");
    expect(postingLanguage(EN_TEXT)).toBe("en");
    expect(postingLanguage("React, TypeScript, Node")).toBeNull();
    expect(postingLanguage("")).toBeNull();
  });
});

describe("applySearchFilters", () => {
  it("skips unskilled titles only when asked", () => {
    expect(looksUnskilled("Produktionshelfer (m/w/d)")).toBe(true);
    expect(looksUnskilled("Software Engineer")).toBe(false);
    const rows = [draft("Lagerhelfer"), draft("Software Engineer")];
    expect(applySearchFilters(rows, { keywords: "x" }).kept).toHaveLength(2);
    expect(applySearchFilters(rows, { keywords: "x", skilledOnly: true })).toEqual({ kept: [rows[1]], dropped: 1 });
  });

  it("filters by level and language but keeps postings it cannot read", () => {
    const rows = [
      draft("Senior Engineer", EN_TEXT),
      draft("Engineer", DE_TEXT),
      draft("Engineer", "short"),
    ];
    const bySeniority = applySearchFilters(rows, { keywords: "x", seniority: ["mid"] });
    expect(bySeniority.kept.map((r) => r.title)).toEqual(["Engineer", "Engineer"]);
    const english = applySearchFilters(rows, { keywords: "x", languages: ["en"] });
    expect(english.kept).toEqual([rows[0], rows[2]]);
    expect(english.dropped).toBe(1);
  });
});
