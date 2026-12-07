import { describe, expect, it } from "vitest";
import { FIT_WEIGHTS, fitScore } from "./score";
import type { CVContent } from "@/types/cv";

const cv = {
  summary: "Frontend developer building React and TypeScript apps with Next.js",
  positioning: "Frontend Developer",
  skills: [{ label: "Tech", items: "React, TypeScript, Next.js, Tailwind, Node.js" }],
  experience: [{ title: "Frontend Developer", company: "Acme", dates: "2019 – 2026", bullets: [] }],
  education: [],
  languages: [
    { name: "English", level: "C1", mother: false },
    { name: "German", level: "A2", mother: false },
  ],
  contact: { city: "Hamburg, Germany" },
} as unknown as CVContent;

const now = new Date("2026-12-07T00:00:00Z");
const EN = "We are looking for a frontend developer with React and TypeScript experience. You will build our Next.js app with Tailwind and you are part of our team.";
const DE = "Wir suchen für unser Team eine Entwicklerin mit React und TypeScript. Du arbeitest mit uns an der Plattform und bist für die Weiterentwicklung zuständig, sie haben Erfahrung.";

describe("fitScore", () => {
  it("ranks a matching posting above an unrelated one", () => {
    const good = fitScore(cv, { title: "Frontend Developer (m/w/d)", description: "Wir suchen React und TypeScript Erfahrung mit Next.js und Tailwind." }, now);
    const bad = fitScore(cv, { title: "Steuerfachangestellte (m/w/d)", description: "Buchhaltung, DATEV, Lohnabrechnung und Jahresabschluss." }, now);
    expect(good.score).toBeGreaterThan(bad.score);
    expect(good.score).toBeGreaterThanOrEqual(50);
    expect(bad.score).toBeLessThan(30);
    expect(good.matched).toContain("react");
  });

  it("stays within 0..100 and handles empties", () => {
    expect(fitScore(cv, { title: "", description: "" }, now)).toMatchObject({ score: 0, breakdown: [] });
    const s = fitScore(cv, { title: "React React", description: "react ".repeat(500) }, now).score;
    expect(s).toBeLessThanOrEqual(100);
  });

  it("explains itself with criteria that each stay within their weight", () => {
    const fit = fitScore(cv, { title: "Senior Frontend Developer", description: EN, city: "Hamburg", country: "Germany" }, now);
    const keys = fit.breakdown.map((c) => c.key);
    expect(keys).toEqual(["skills", "title", "seniority", "language", "location"]);
    for (const c of fit.breakdown) {
      expect(c.max).toBe(FIT_WEIGHTS[c.key]);
      expect(c.points).toBeGreaterThanOrEqual(0);
      expect(c.points).toBeLessThanOrEqual(c.max);
      expect(c.note.length).toBeGreaterThan(0);
    }
    expect(fit.breakdown.find((c) => c.key === "seniority")?.points).toBe(10);
    expect(fit.breakdown.find((c) => c.key === "location")?.points).toBe(10);
  });

  it("scores language from the CV's own levels", () => {
    const en = fitScore(cv, { title: "Frontend Developer", description: EN }, now).breakdown.find((c) => c.key === "language");
    const de = fitScore(cv, { title: "Frontend Developer", description: DE }, now).breakdown.find((c) => c.key === "language");
    expect(en?.points).toBe(10);
    expect(de?.points).toBe(0);
  });

  it("leaves out criteria it cannot judge instead of guessing", () => {
    const fit = fitScore(cv, { title: "Frontend Developer", description: "React TypeScript Next.js" }, now);
    expect(fit.breakdown.map((c) => c.key)).toEqual(["skills", "title"]);
    const remote = fitScore(cv, { title: "Frontend Developer", description: "React", remote: true }, now);
    expect(remote.breakdown.find((c) => c.key === "location")?.note).toMatch(/remote/i);
  });
});
