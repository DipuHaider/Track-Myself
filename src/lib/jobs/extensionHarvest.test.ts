import { describe, expect, it } from "vitest";
import {
  canonicalUrl, clampPages, indeedHost, looksBlocked, postingKey, readingPauseMs, siteForHost,
} from "../../../browser-extension/src/harvest";
import { postingIdentity } from "@/lib/applicationFlags";
import type { Application } from "@/types/application";

const emptyRoot = { querySelector: () => null } as unknown as ParentNode;

describe("multi-page harvest helpers", () => {
  it("keeps the page count between 1 and 5", () => {
    expect(clampPages(3)).toBe(3);
    expect(clampPages(9)).toBe(5);
    expect(clampPages(0)).toBe(1);
    expect(clampPages("abc")).toBe(3);
  });

  it("pauses 4 to 8 seconds between pages", () => {
    expect(readingPauseMs(() => 0)).toBe(4000);
    expect(readingPauseMs(() => 0.999)).toBeLessThan(8000);
  });

  it("stops at sign-in walls", () => {
    expect(looksBlocked("https://www.linkedin.com/authwall?trk=x", emptyRoot)).toBe(true);
    expect(looksBlocked("https://www.linkedin.com/checkpoint/challenge", emptyRoot)).toBe(true);
    expect(looksBlocked("https://www.linkedin.com/jobs/search/?keywords=react", emptyRoot)).toBe(false);
    const captcha = { querySelector: () => ({}) } as unknown as ParentNode;
    expect(looksBlocked("https://www.xing.com/jobs/search", captcha)).toBe(true);
  });
});

describe("posting keys match the server's identity", () => {
  const cases: [Parameters<typeof postingKey>[0], string][] = [
    ["linkedin", "https://de.linkedin.com/jobs/view/4012345678/?trk=abc"],
    ["linkedin", "https://www.linkedin.com/jobs/search/?currentJobId=4012345678&keywords=react"],
    ["xing", "https://www.xing.com/jobs/hamburg-frontend-developer-123456789"],
    ["indeed", "https://de.indeed.com/viewjob?jk=abc123def"],
  ];

  it.each(cases)("%s %s", (site, href) => {
    const key = postingKey(site, href);
    const url = canonicalUrl(site, href);
    expect(key).not.toBeNull();
    expect(postingIdentity({ jobPostUrl: url } as Application)).toBe(key);
  });
});

describe("siteForHost", () => {
  it("recognises regional and bare hosts", () => {
    expect(siteForHost("de.linkedin.com")).toBe("linkedin");
    expect(siteForHost("www.linkedin.com")).toBe("linkedin");
    expect(siteForHost("linkedin.com")).toBe("linkedin");
    expect(siteForHost("de.indeed.com")).toBe("indeed");
    expect(siteForHost("uk.indeed.com")).toBe("indeed");
    expect(siteForHost("www.xing.com")).toBe("xing");
    expect(siteForHost("www.stepstone.de")).toBe("stepstone");
  });

  it("rejects look-alike hosts", () => {
    expect(siteForHost("notlinkedin.com")).toBe("other");
    expect(siteForHost("linkedin.com.evil.example")).toBe("other");
    expect(siteForHost("example.com")).toBe("other");
  });
});

describe("indeedHost", () => {
  it("keeps the country site that listed the job", () => {
    expect(indeedHost("https://de.indeed.com/viewjob?jk=abc")).toBe("de.indeed.com");
    expect(indeedHost("https://indeed.com/viewjob?jk=abc")).toBe("www.indeed.com");
    expect(indeedHost("https://evil.example/?jk=abc")).toBe("www.indeed.com");
    expect(indeedHost("not a url")).toBe("www.indeed.com");
  });
});
