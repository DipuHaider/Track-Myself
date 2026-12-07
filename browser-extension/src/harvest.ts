export type HarvestSite = "linkedin" | "xing" | "stepstone" | "indeed";

export type HarvestedLead = {
  title: string;
  company: string;
  url: string;
  location?: string;
  postedAgeText?: string;
  postedAt?: string;
  externalId?: string;
};

/* Regional hosts (de.linkedin.com, de.indeed.com, uk.indeed.com) serve the
   same pages as the main domain, so a suffix match is enough. */
export function siteForHost(hostname: string): HarvestSite | "other" {
  const h = hostname.toLowerCase();
  const on = (domain: string) => h === domain || h.endsWith(`.${domain}`);
  if (on("linkedin.com")) return "linkedin";
  if (on("indeed.com")) return "indeed";
  if (on("xing.com")) return "xing";
  if (on("stepstone.de")) return "stepstone";
  return "other";
}

/* An Indeed job id only resolves on the country site that listed it, so the
   regional host (de.indeed.com) is kept instead of forcing www.indeed.com. */
export function indeedHost(href: string): string {
  try {
    const host = new URL(href).hostname.toLowerCase();
    if (host === "indeed.com" || host.endsWith(".indeed.com")) return host === "indeed.com" ? "www.indeed.com" : host;
  } catch {
    /* relative or malformed: fall through */
  }
  return "www.indeed.com";
}

type SiteRule = {
  isSearchPage: (url: URL) => boolean;
  link: RegExp;
  card: string;
  title: string[];
  company: string[];
  location: string[];
  posted: string[];
  canonical: (href: string) => { url: string; id: string } | null;
};

const RULES: Record<HarvestSite, SiteRule> = {
  linkedin: {
    isSearchPage: (u) => /^\/jobs\/(search|collections)/.test(u.pathname),
    link: /\/jobs\/view\/(\d+)/,
    card: "li[data-occludable-job-id], li.jobs-search-results__list-item, div.job-card-container, li.scaffold-layout__list-item",
    title: ["a.job-card-list__title", "a.job-card-container__link", ".job-card-list__title--link", "strong"],
    company: [".artdeco-entity-lockup__subtitle", ".job-card-container__primary-description", ".job-card-container__company-name"],
    location: [".job-card-container__metadata-item", ".artdeco-entity-lockup__caption"],
    posted: ["time", ".job-card-container__listed-time", ".job-card-list__footer-wrapper time"],
    canonical: (href) => {
      const id = href.match(/\/jobs\/view\/(\d+)/)?.[1];
      return id ? { url: `https://www.linkedin.com/jobs/view/${id}/`, id } : null;
    },
  },
  xing: {
    isSearchPage: (u) => /^\/jobs\/(search|find)/.test(u.pathname) || (u.pathname === "/jobs" && u.search.includes("keywords")),
    link: /\/jobs\/[a-z0-9-]+-\d{5,}/i,
    card: "article, li[data-testid*='job'], div[data-testid*='job-search-result']",
    title: ["h2", "h3", "[data-testid*='job-teaser-list-title']", "a[data-testid*='job']"],
    company: ["[data-testid*='company']", "p", "span"],
    location: ["[data-testid*='location']", "[class*='location']"],
    posted: ["time", "[data-testid*='date']", "[class*='date']"],
    canonical: (href) => {
      const m = href.match(/(https:\/\/www\.xing\.com)?(\/jobs\/[a-z0-9-]+-(\d{5,}))/i);
      return m ? { url: `https://www.xing.com${m[2]}`, id: m[3] } : null;
    },
  },
  stepstone: {
    isSearchPage: (u) => /^\/(jobs|work)\//.test(u.pathname) || u.pathname.startsWith("/5/ergebnisliste"),
    link: /\/stellenangebote--[^"?#]+--\d+-inline\.html/i,
    card: "article[data-at='job-item'], article[data-testid*='job-item'], article",
    title: ["[data-at='job-item-title']", "h2", "a[data-at='job-item-title']"],
    company: ["[data-at='job-item-company-name']", "[data-testid*='company']", "span[class*='company']"],
    location: ["[data-at='job-item-location']", "[data-testid*='location']"],
    posted: ["[data-at='job-item-timeago']", "time"],
    canonical: (href) => {
      const m = href.match(/(https:\/\/www\.stepstone\.de)?(\/stellenangebote--[^"?#]+--(\d+)-inline\.html)/i);
      return m ? { url: `https://www.stepstone.de${m[2]}`, id: m[3] } : null;
    },
  },
  indeed: {
    isSearchPage: (u) => u.pathname.startsWith("/jobs") || u.pathname === "/",
    link: /[?&](?:jk|vjk)=([a-z0-9]+)/i,
    card: "div.job_seen_beacon, li div.cardOutline, td.resultContent",
    title: ["h2.jobTitle span[title]", "h2.jobTitle", "a.jcs-JobTitle span"],
    company: ["[data-testid='company-name']", ".companyName"],
    location: ["[data-testid='text-location']", ".companyLocation"],
    posted: ["[data-testid='myJobsStateDate']", ".date"],
    canonical: (href) => {
      const id = href.match(/[?&](?:jk|vjk)=([a-z0-9]+)/i)?.[1];
      return id ? { url: `https://${indeedHost(href)}/viewjob?jk=${id}`, id } : null;
    },
  },
};

export function isSearchPage(site: HarvestSite, href = location.href): boolean {
  try {
    return RULES[site].isSearchPage(new URL(href));
  } catch {
    return false;
  }
}

function textOf(root: Element, selectors: string[]): string {
  for (const sel of selectors) {
    const el = root.querySelector(sel);
    const t = el?.textContent?.replace(/\s+/g, " ").trim();
    if (t) return t;
  }
  return "";
}

/* Reads only what the results page already shows: cards rendered in the
   owner's own browser after they opened their own search. No scrolling and no
   extra requests to the site. Moving to the next results page is the owner's
   choice (decision D3, December 2026): it presses the site's own Next control
   in the visible tab, at most HARVEST_PAGES_MAX pages, at a reading pace, and
   stops at any sign-in wall or captcha. */
export function harvestCards(site: HarvestSite, limit = 50): HarvestedLead[] {
  const rule = RULES[site];
  const seen = new Set<string>();
  const out: HarvestedLead[] = [];

  const anchors = [...document.querySelectorAll<HTMLAnchorElement>("a[href]")].filter((a) => rule.link.test(a.href));
  for (const a of anchors) {
    const canon = rule.canonical(a.href);
    if (!canon || seen.has(canon.id)) continue;
    const card = a.closest(rule.card) ?? a.parentElement?.parentElement ?? a;
    const title = textOf(card, rule.title) || a.textContent?.replace(/\s+/g, " ").trim() || "";
    let company = textOf(card, rule.company);
    if (company === title) company = "";
    if (!title || !company || title.length > 300) continue;
    seen.add(canon.id);
    const timeEl = card.querySelector("time[datetime]");
    out.push({
      title: title.slice(0, 300),
      company: company.slice(0, 200),
      url: canon.url,
      externalId: canon.id,
      location: textOf(card, rule.location).slice(0, 200) || undefined,
      postedAgeText: textOf(card, rule.posted).slice(0, 60) || undefined,
      postedAt: timeEl?.getAttribute("datetime") ?? undefined,
    });
    if (out.length >= limit) break;
  }
  return out;
}

export const HARVEST_PAGES_DEFAULT = 3;
export const HARVEST_PAGES_MAX = 5;

export function clampPages(raw: unknown): number {
  const n = Math.round(Number(raw));
  return Number.isFinite(n) ? Math.min(HARVEST_PAGES_MAX, Math.max(1, n)) : HARVEST_PAGES_DEFAULT;
}

/* 4–8 seconds: about the time it takes to glance down one page of results. */
export function readingPauseMs(random = Math.random): number {
  return 4000 + Math.floor(random() * 4000);
}

const NEXT_CONTROLS: Record<HarvestSite, string[]> = {
  linkedin: [
    "button[aria-label='View next page']",
    "button.jobs-search-pagination__button--next",
    "li.artdeco-pagination__indicator--number.active + li button",
    "li.artdeco-pagination__indicator--number.selected + li button",
  ],
  xing: ["a[rel='next']", "[data-testid='pagination-next']", "a[aria-label*='next' i]", "button[aria-label*='next' i]"],
  stepstone: ["a[data-at='pagination-next']", "a[aria-label*='Nächste']", "a[aria-label*='next' i]", "a[rel='next']"],
  indeed: ["a[data-testid='pagination-page-next']", "a[aria-label='Next Page']", "a[aria-label='Next']"],
};

export function findNextControl(site: HarvestSite, root: ParentNode = document): HTMLElement | null {
  for (const sel of NEXT_CONTROLS[site]) {
    const el = root.querySelector<HTMLElement>(sel);
    if (!el) continue;
    if (el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true") continue;
    return el;
  }
  return null;
}

const BLOCKED_PATH = /\/(authwall|checkpoint|uas\/login|login|signin|captcha)/i;
const BLOCKED_SELECTOR = [
  "iframe[src*='captcha']",
  "iframe[title*='captcha' i]",
  "#captcha-internal",
  "form[action*='checkpoint']",
  "[data-test-id='authwall']",
].join(", ");

/* A sign-in wall or a captcha means the site wants a person; paging stops. */
export function looksBlocked(href: string, root: ParentNode = document): boolean {
  try {
    if (BLOCKED_PATH.test(new URL(href).pathname)) return true;
  } catch {
    return true;
  }
  return Boolean(root.querySelector(BLOCKED_SELECTOR));
}

/* The same posting key the server uses (`linkedin:123`), so the extension can
   tell whether the job open in this tab is a lead still missing its
   description. LinkedIn's split view carries the id in ?currentJobId=. */
export function postingKey(site: HarvestSite, href: string): string | null {
  const direct = RULES[site].canonical(href);
  if (direct) return `${site}:${direct.id}`;
  if (site === "linkedin") {
    const id = href.match(/[?&]currentJobId=(\d+)/)?.[1];
    if (id) return `linkedin:${id}`;
  }
  return null;
}

export function canonicalUrl(site: HarvestSite, href: string): string | null {
  const direct = RULES[site].canonical(href);
  if (direct) return direct.url;
  if (site === "linkedin") {
    const id = href.match(/[?&]currentJobId=(\d+)/)?.[1];
    if (id) return `https://www.linkedin.com/jobs/view/${id}/`;
  }
  return null;
}
