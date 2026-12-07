# TrackMyself 3.0 — task tracker

The single list of what is done, in progress and still to do. It replaces the open items in
`docs/ROADMAP.md`, the status box in `docs/TrackMyself_AI_Work_Plan.md` and the deferred list in
`docs/AUDIT-2026-10.md`; those files stay as history and background.

Inputs: [`3.0/New ideas.txt`](3.0/New%20ideas.txt) (owner) and
[`3.0/ChatGPT Suggestions.md`](3.0/ChatGPT%20Suggestions.md), matched against the code on 2026-12-07.

**Status:** `TODO` · `IN PROGRESS` · `DONE` · `PARTIAL` · `BLOCKED` · `R&D` · `PARKED`
**Source:** I = owner idea · G = ChatGPT · R = ROADMAP · W = AI Work Plan · A = audit (Oct 2026 or Dec 2026)

## Decisions (owner, 2026-12-07)

| # | Decision |
|---|---|
| D1 | Agent workflows are built in the app: fixed workflows on the existing AI gateway, run state in MongoDB, one step per request (fits Vercel Hobby's 60 s). A separate Node service (LangGraph.js + BullMQ/Redis on a VPS, calling `/api/v1`) is an R&D track. |
| D2 | The job board comes first, focused on LinkedIn, XING and Make it in Germany; other sources follow. |
| D3 | LinkedIn/XING reach the board through a better extension harvest only. No server-side scraping of either site, no Gmail import. |
| D4 | Career Advisor: data dashboard and an AI learning plan first; a conversational coach later. |
| D5 | Every 3.0 module is owner first: superadmin always, premium once its admin flag is on. |
| D6 | Order: board → apply pack → Career Advisor → interview coach → chat coach. |
| D7 | Every older pending item that fits this direction is scheduled; only blocked or conflicting items are parked. |
| D8 | This tracker lives in the repo and is updated as work lands. |

Rules that bind every phase: the USD 10 AI ceiling and unmetered BYOK stay; all AI goes through
`runAiTask`/`runAiJsonTask`; nothing clicks Submit on a job site and `/api/v1` gets no approve or submit;
new Mongoose models and npm packages need the owner's OK when their phase starts; each module gets its own
`AppSettings.features.<module>` flag; every new userId-scoped collection joins `purgeUserData()` and the
JSON export.

## Where things stood (2026-12-07)

**Owner idea 1, New Jobs board: PARTIAL.** The `/me/jobs` inbox, saved searches, the daily cron,
Bundesagentur + Adzuna search, extension harvest (LinkedIn, XING, StepStone, Indeed main domains), dedupe,
fit score, `prepareLead` (application + tailored CV + cover letter + gap check), the assisted-apply kit and
the daily report exist. Missing: Make it in Germany handling (its listings come from the Bundesagentur feed),
regional domains, multi-page harvest, descriptions for harvested cards, role/type/seniority/language
filters, a weekly cadence, "new today / this week" views, a min-fit control, resume and email in the pack.

**Owner idea 2, Career Advisor: not started.** Only `/api/v1/insights`, the Colab notebook and the
job-hunt report exist.

**ChatGPT proposal:**

| Item | Status |
|---|---|
| Manual entry, extension capture, job APIs, status timeline, Withdrawn, offer outcome | DONE |
| Master career profile, AI tailoring, AI gateway, cost ledger, model routing, provider abstraction | DONE |
| MCP server (stdio, 12 tools), n8n recipes | DONE |
| Duplicate detection (normalised names, posting ids) | DONE; fuzzy matching TODO |
| Prompt-injection fencing | DONE (finished in P0-3) |
| AI follow-up suggestions | PARTIAL (triage text, follow-up to-dos) |
| Factual validation of generated documents | PARTIAL (CV skills only) |
| CV versions per application | PARTIAL |
| JD analyser / ATS keywords | PARTIAL (browser tool, not linked to CV) |
| Explainable fit score, persisted gap analysis | PARTIAL |
| Tool layer for agents | PARTIAL (`/api/v1` + MCP) |
| Job URL import, paste-JD-to-form, CSV import | TODO |
| Multiple CV profiles per career direction | TODO |
| Agents, workflow engine, run state, activity view, chat workspace | TODO |
| Mock interview, answer feedback, STAR helper, question log | TODO |
| Career analytics, roadmap, market view, company research | TODO |
| Per-task AI flags, AI usage reports, evaluation benchmark | TODO |
| RAG / vector search, LangGraph / Redis service | R&D |

## Phase 0 — Fixes and tracker

| ID | Task | Src | Status | Notes |
|---|---|---|---|---|
| P0-1 | This tracker; source files moved to `docs/3.0/`; ROADMAP, AI Work Plan and GOALS point here | D8 | DONE | |
| P0-2 | `.env.example`: `OPENAI_API_KEY=claude` back to empty | A | DONE | stray uncommitted value |
| P0-3 | Fence the remaining user text in prompts (CV tailoring, interview, salary, cover letter, email) | A | DONE | `fenceFields()` in `src/lib/ai/prompt.ts`; `promptFencing.test.ts` |
| P0-4 | Save-time duplicate check (409) uses the same rule as the list badges | A | DONE | `findDuplicateOf()` in `applicationFlags.ts`, `src/lib/applicationDuplicates.ts`; form warning too |
| P0-5 | Daily hunt serves the least recently served accounts first | A, R | DONE | `User.jobHuntRunAt` |
| P0-6 | FAQ and site copy: twelve stages incl. Withdrawn | A | DONE | |
| P0-7 | Remove the deprecated `NEXT_PUBLIC_WEB3FORMS_KEY` fallback | R | DONE | set `WEB3FORMS_ACCESS_KEY` in Vercel if only the old name was set |

## Phase 1 — New Jobs board (LinkedIn, XING, Make it in Germany first)

| ID | Task | Src | Status | Notes |
|---|---|---|---|---|
| P1-1 | Make it in Germany preset on the Bundesagentur source: no temp agencies, no private placement; unskilled roles approximated by title | I | DONE | `baSearchParams()`; live check of `zeitarbeit`/`pav` still to run once |
| P1-2 | Make it in Germany badge and link per Bundesagentur lead (test whether MiiG job URLs take the BA reference number first) | I | DONE | checked at run time: a link is kept only if the page names the BA reference (`miigListing()`) |
| P1-3 | Saved-search presets: Make it in Germany, LinkedIn search, XING search | I | DONE | `SavedSearches.tsx`, `searchLinks.ts` |
| P1-4 | Extension: regional LinkedIn/Indeed/XING domains; keep the regional host in Indeed links | R, A | DONE | `siteForHost()`, `indeedHost()` |
| P1-5 | Extension: harvest up to 5 result pages by pressing the site's own Next, at human pace, stopping at login walls or captchas | D3 | DONE | "Send N pages"; run state in sessionStorage survives reloads |
| P1-6 | Extension: "Run my saved searches" in visible tabs, started by a click | D3 | DONE | popup button; `/api/extension/searches` |
| P1-7 | Extension: opening a job that is already a lead fills in its description and re-scores it | I | DONE | `/api/extension/leads/missing` + `/enrich` (merge-only ingest) |
| P1-8 | Extension 1.3.0 build and Chrome Web Store resubmission | — | IN PROGRESS | built 1.3.0; owner submits to the Web Store; users re-consent to new hosts |
| P1-9 | Search filters: up to 3 role keywords, employment type, seniority, posting language, remote mode, exclude agencies | I, G | DONE | `filters.ts`; each extra title is another query inside the 35 s per-user budget |
| P1-10 | Per-search cadence: daily or weekly (+ weekday) | I | DONE | weekly searches look back at least 7 days |
| P1-11 | Board views "New today", "This week", "All open" + filters (platform incl. Make it in Germany, min fit, posted within, remote, language) | I | DONE | `JobInbox.tsx`, `leadFilter()` |
| P1-12 | Explainable fit: weighted criteria with breakdown and matched/missing terms on card and lead page | G | DONE | run the `rescore-open-leads` migration once and check its before/after floor counts |
| P1-13 | More official sources: Arbeitnow, Greenhouse/Lever boards for watched companies, Adzuna other countries | D2, R | DONE | `sources/arbeitnow.ts`, `sources/companyBoards.ts` (Settings → Job hunt), Adzuna country per search; payload shapes from the providers' docs, re-check after deploy (this network blocks them) |
| P1-14 | Import a job from a URL (guarded server fetch, schema.org JobPosting) | G | DONE | `urlImport.ts`, `/api/applications/import-url`; "Import" beside the job link; LinkedIn/XING → extension |
| P1-15 | Paste a job description to prefill the application form | G | DONE | `pastedPosting.ts`, labels and copied board headers only; AI extraction not added (follow-up if the plain parse misses too often) |

## Phase 2 — Apply pack (in-app workflow)

| ID | Task | Src | Status | Notes |
|---|---|---|---|---|
| P2-1 | Workflow run record: steps, state, cost, source versions; one step per request, resumable | G, W, D1 | TODO | new model, needs OK |
| P2-2 | Pack steps: JD analysis → match → tailored CV → resume → cover letter → application email → reviewer | I, G, W | TODO | extends `prepare.ts` |
| P2-3 | Reviewer: code checks on employers, dates, titles, certifications and numbers + optional low-cost model check | G, W | TODO | |
| P2-4 | Agent activity timeline; approve / edit / reject per document | G | TODO | |
| P2-5 | Document versions (original → generated → edited → approved); no same-day overwrite; tailored files shown on the application | G, A | TODO | may need a model |
| P2-6 | Persist the application gap analysis | A | TODO | |
| P2-7 | Target CV profiles per career direction | G | TODO | |
| P2-8 | Format choice per pack (ATS full/compact, Europass, Designer; Lebenslauf superadmin) | I | TODO | |
| P2-9 | Follow-up email AI task for submitted applications | G | TODO | |
| P2-10 | Per-ATS fill adapters: Workday, Greenhouse, Lever, Personio, SuccessFactors, iframes | R | TODO | |
| P2-11 | 20-case CV/JD benchmark and eval script as the pack's release gate | W | TODO | |
| P2-12 | Per-task AI on/off flags | W | TODO | |

## Phase 3 — Career Advisor

| ID | Task | Src | Status |
|---|---|---|---|
| P3-1 | `/me/career`: funnel applied → reply → interview → offer, by platform and month | I, G | TODO |
| P3-2 | Skill demand across own leads and applications; recurring gaps | I, G | TODO |
| P3-3 | Target roles and progress (uses P2-7 profiles) | I, G | TODO |
| P3-4 | AI learning roadmap on demand (`career.roadmap`; numbers from code, model interprets) | I, G | TODO |
| P3-5 | Market view from own leads: language mix, remote share, salary ranges, top employers, by country | G | TODO |
| P3-6 | Company brief from the posting and notes | G | TODO |
| P3-7 | Portal sidebar grouped: Jobs · Documents · Career · Settings | G | TODO |

## Phase 4 — Interview coach

| ID | Task | Src | Status |
|---|---|---|---|
| P4-1 | Question log per round: questions asked, hard topics, self-rating | G | TODO |
| P4-2 | Answer capture with AI feedback and a STAR helper | G | TODO |
| P4-3 | Text mock interview with bounded turns and a per-session cost cap | G | TODO |
| P4-4 | Recurring weak topics across interviews, fed to the Career Advisor | G | TODO |

## Phase 5 — Conversational career coach

| ID | Task | Src | Status |
|---|---|---|---|
| P5-1 | Chat over read-only tools, BYOK first, strict per-session cap under the USD 10 ceiling | I, G | TODO |
| P5-2 | The coach can start Phase 2 workflows; every write needs the owner's approval | G | TODO |

## Phase 6 — Scheduled backlog (alongside the phases, in this order)

| ID | Task | Src | Status | Notes |
|---|---|---|---|---|
| P6-1 | CSV export and import of applications | R | TODO | |
| P6-2 | Weekly digest and follow-up reminder emails with opt-out; follow-up to-dos for every user | R, A | TODO | |
| P6-3 | Daily report snapshots | R | TODO | |
| P6-4 | Fuzzy duplicate matching after a labelled set; fuzzy title matching across sources | R, W | TODO | |
| P6-5 | Two-factor sign-in (authenticator app) and verified email change | R, D7 | TODO | package OK needed |
| P6-6 | Billing provider adapter (merchant of record that onboards Bangladeshi entities) | R | BLOCKED | vendor |
| P6-7 | MCP remote HTTP transport with MCP authorization; CV, interview and workflow tools | R, G | TODO | |
| P6-8 | Admin AI usage report from `AiCallLog`; per-task model pin control | A | TODO | |
| P6-9 | First DB tests (ingest dedupe, budget reservation); CI `test-db` runs none today | A | TODO | |
| P6-10 | Component tests (`@testing-library/react` + `jsdom`) | R | TODO | package OK needed |
| P6-11 | Progressive web app (manifest, offline application list) | R | TODO | |
| P6-12 | Pin GitHub Actions by SHA; upgrade `@huggingface/transformers` | R | TODO | |
| P6-13 | Pricing page wording when 3.0 modules open to premium | A | TODO | |

## R&D

| ID | Item |
|---|---|
| RD-1 | Separate agent service proof of concept: Node + LangGraph.js + BullMQ/Redis on a VPS, calling `/api/v1` with a scoped token |
| RD-2 | A queue for the daily hunt past a handful of accounts (Vercel Pro, or one invocation per account) |
| RD-3 | RAG over own documents (Atlas Vector Search), only if Phases 2–5 show a need |
| RD-4 | A learned fit score once enough replies exist |

## Parked

- Teams and organisations.
- UI translation (prompts already answer in the posting's language).
- Server-side scraping of LinkedIn or XING — never.
- Automatic submission of applications — never.
- `CVProfile.userId` / `CVFile.userId` stored as String.
- A separate product (ChatGPT options B and C).
- Gmail or alert-email import (declined in D3; the n8n recipe in `docs/automation.md` remains).
