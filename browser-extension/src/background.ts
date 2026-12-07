const API_BASE = "https://trackmyself.webarden.tech";
const TRUSTED_ORIGINS = [API_BASE, "https://track-myself.vercel.app"];

interface AuthState {
  token: string;
  name:  string;
  email: string;
}

interface JobPayload {
  companyName: string;
  jobTitle:    string;
  location:    string;
  jobPostUrl:  string;
  notes:       string;
  platform?:       string;
  jobType?:        string;
  workplaceType?:  string;
  salary?:         string;
  jobDescription?: string;
  postedAt?:          string;
  postedAgeText?:     string;
  postingPrecision?:  "exact" | "approximate";
  submissionMethod?:  string;
  submissionDetail?:  string;
}

type InMsg =
  | { type: "GET_AUTH" }
  | { type: "LOGIN";   email: string; password: string }
  | { type: "LOGOUT" }
  | { type: "OPEN_CONNECT" }
  | { type: "ADD_JOB"; job: JobPayload }
  | { type: "HARVEST"; site: string; leads: unknown[] }
  | { type: "LIST_READY" }
  | { type: "FETCH_KIT"; leadId: string }
  | { type: "MARK_SUBMITTED"; leadId: string; method?: string }
  | { type: "INJECT_ASSIST" }
  | { type: "RUN_SAVED_SEARCHES" }
  | { type: "HARVEST_DONE"; created?: number; known?: number; note?: string }
  | { type: "ENRICH_LEAD"; site: string; key: string; lead: Record<string, unknown> };

/* One authorised call to the TrackMyself API. A 401 means the token expired
   or was revoked, so it is dropped and the caller is told to sign in again. */
type ApiResult = { ok: true; data: unknown } | { ok: false; error: string; authExpired?: boolean };

async function api(path: string, init: RequestInit = {}): Promise<ApiResult> {
  const auth = await getAuth();
  if (!auth) return { ok: false, error: "Sign in to the TrackMyself extension first.", authExpired: true };
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${auth.token}`,
    },
  });
  const data = await res.json().catch(() => ({})) as unknown;
  if (res.status === 401) {
    await clearAuth();
    return { ok: false, error: "Session expired — please sign in again", authExpired: true };
  }
  if (!res.ok) return { ok: false, error: ((data as { error?: string }).error) ?? `Request failed (${res.status})` };
  return { ok: true, data };
}

const LEAD_ID = /^[a-f0-9]{24}$/i;

/* Posting keys of open leads that still lack a description, refreshed at
   most every ten minutes. Only a job whose key is on this list is sent. */
const MISSING_TTL_MS = 10 * 60_000;
let missingCache: { keys: Set<string>; at: number } | null = null;

async function missingKeys(): Promise<Set<string>> {
  if (missingCache && Date.now() - missingCache.at < MISSING_TTL_MS) return missingCache.keys;
  const res = await api("/api/extension/leads/missing");
  const keys = res.ok ? ((res.data as { keys?: unknown }).keys ?? []) as unknown[] : [];
  missingCache = { keys: new Set(keys.filter((k): k is string => typeof k === "string")), at: Date.now() };
  return missingCache.keys;
}

// ── storage helpers ──────────────────────────────────────────────────────────

async function getAuth(): Promise<AuthState | null> {
  const r = await chrome.storage.local.get("tm_auth");
  return (r.tm_auth as AuthState) ?? null;
}

async function setAuth(a: AuthState) {
  await chrome.storage.local.set({ tm_auth: a });
}

async function clearAuth() {
  await chrome.storage.local.remove("tm_auth");
}

// ── sign-in handed over by the website (Google and other web logins) ─────────

chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
  const msg = message as { type?: string; token?: unknown; name?: unknown; email?: unknown };
  if (!sender.origin || !TRUSTED_ORIGINS.includes(sender.origin)) return;
  if (msg?.type !== "TM_CONNECT" || typeof msg.token !== "string" || !msg.token) {
    sendResponse({ ok: false });
    return;
  }
  setAuth({
    token: msg.token,
    name:  typeof msg.name  === "string" ? msg.name  : "",
    email: typeof msg.email === "string" ? msg.email : "",
  })
    .then(() => sendResponse({ ok: true }))
    .catch(() => sendResponse({ ok: false }));
  return true;
});

// ── message handler ──────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener(
  (message: InMsg, sender, sendResponse) => {
    handle(message, sender)
      .then(sendResponse)
      .catch((e: unknown) =>
        sendResponse({ ok: false, error: (e as Error).message ?? "Unknown error" })
      );
    return true;
  }
);

// ── saved-search runner ─────────────────────────────────────────────────────

/* Started only from the popup. Each saved LinkedIn/XING/StepStone/Indeed
   search opens in a background tab the owner can see, the content script there
   pages through it at a reading pace, and the tab closes when it is done. One
   search at a time, with a pause between them; no timer ever starts a run. */
type RunStatus = { running: boolean; done: number; total: number; created: number; known: number; note: string; at: number };

const TAB_TIMEOUT_MS = 4 * 60_000;
const LOAD_TIMEOUT_MS = 45_000;
const waiting = new Map<number, (r: { created: number; known: number; note: string }) => void>();
let runActive = false;

async function setRunStatus(s: RunStatus) {
  await chrome.storage.local.set({ tm_run_status: s });
}

function pause(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function waitForLoad(tabId: number): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      resolve(false);
    }, LOAD_TIMEOUT_MS);
    const listener = (id: number, info: { status?: string }) => {
      if (id !== tabId || info.status !== "complete") return;
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(listener);
      resolve(true);
    };
    chrome.tabs.onUpdated.addListener(listener);
  });
}

function waitForHarvest(tabId: number): Promise<{ created: number; known: number; note: string }> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      waiting.delete(tabId);
      resolve({ created: 0, known: 0, note: "Timed out" });
    }, TAB_TIMEOUT_MS);
    waiting.set(tabId, (r) => {
      clearTimeout(timer);
      waiting.delete(tabId);
      resolve(r);
    });
  });
}

async function runSavedSearches(urls: string[], pages: number) {
  runActive = true;
  const status: RunStatus = { running: true, done: 0, total: urls.length, created: 0, known: 0, note: "", at: Date.now() };
  await setRunStatus(status);
  try {
    for (const url of urls) {
      const tab = await chrome.tabs.create({ url, active: false });
      if (tab.id === undefined) continue;
      let result = { created: 0, known: 0, note: "Did not load" };
      if (await waitForLoad(tab.id)) {
        await pause(2000 + Math.floor(Math.random() * 2000));
        const done = waitForHarvest(tab.id);
        const started = await chrome.tabs.sendMessage(tab.id, { type: "START_HARVEST", pages }).catch(() => null) as { ok?: boolean; error?: string } | null;
        result = started?.ok ? await done : { created: 0, known: 0, note: started?.error ?? "The page did not answer" };
        if (!started?.ok) waiting.delete(tab.id);
      }
      await chrome.tabs.remove(tab.id).catch(() => undefined);
      status.done++;
      status.created += result.created;
      status.known += result.known;
      status.note = result.note;
      status.at = Date.now();
      await setRunStatus(status);
      if (status.done < urls.length) await pause(5000 + Math.floor(Math.random() * 5000));
    }
  } finally {
    runActive = false;
    status.running = false;
    status.at = Date.now();
    await setRunStatus(status);
  }
}

async function handle(msg: InMsg, sender: chrome.runtime.MessageSender): Promise<unknown> {
  switch (msg.type) {
    case "GET_AUTH": {
      const auth = await getAuth();
      if (!auth) return { ok: false, error: "Not signed in" };
      return { ok: true, user: { name: auth.name, email: auth.email } };
    }

    case "LOGIN": {
      const res  = await fetch(`${API_BASE}/api/extension/auth`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email: msg.email, password: msg.password }),
      });
      const data = await res.json() as Record<string, unknown>;
      if (!res.ok) return { ok: false, error: (data.error as string) ?? "Login failed" };
      await setAuth({
        token: data.token as string,
        name:  (data.name  as string) ?? "",
        email: (data.email as string) ?? msg.email,
      });
      return { ok: true, user: { name: data.name, email: data.email } };
    }

    case "OPEN_CONNECT": {
      await chrome.tabs.create({ url: `${API_BASE}/extension/connect?ext=${chrome.runtime.id}` });
      return { ok: true };
    }

    case "LOGOUT": {
      await clearAuth();
      return { ok: true };
    }

    case "HARVEST": {
      const res = await api("/api/extension/leads", { method: "POST", body: JSON.stringify({ site: msg.site, leads: msg.leads }) });
      return res.ok ? { ok: true, ...(res.data as object) } : res;
    }

    case "RUN_SAVED_SEARCHES": {
      if (runActive) return { ok: false, error: "A run is already going." };
      const res = await api("/api/extension/searches");
      if (!res.ok) return res;
      const urls = ((res.data as { urls?: unknown }).urls ?? []) as unknown[];
      const list = urls.filter((u): u is string => typeof u === "string" && /^https:\/\//.test(u)).slice(0, 10);
      if (!list.length) return { ok: false, error: "No saved LinkedIn, XING, StepStone or Indeed links. Add them to a saved search first." };
      const stored = await chrome.storage.local.get("tm_pages");
      const pages = Math.min(5, Math.max(1, Math.round(Number(stored.tm_pages ?? 3)) || 3));
      void runSavedSearches(list, pages);
      return { ok: true, total: list.length };
    }

    case "HARVEST_DONE": {
      const tabId = sender.tab?.id;
      if (tabId !== undefined) {
        waiting.get(tabId)?.({ created: Number(msg.created) || 0, known: Number(msg.known) || 0, note: String(msg.note ?? "") });
      }
      return { ok: true };
    }

    case "ENRICH_LEAD": {
      if (!/^(linkedin|xing|stepstone|indeed):[a-z0-9-]+$/i.test(msg.key)) return { ok: false };
      const missing = await missingKeys();
      if (!missing.has(msg.key)) return { ok: true, skipped: true };
      const res = await api("/api/extension/leads/enrich", {
        method: "POST",
        body: JSON.stringify({ site: msg.site, lead: msg.lead }),
      });
      if (res.ok) {
        missing.delete(msg.key);
        missingCache = { keys: missing, at: missingCache?.at ?? Date.now() };
      }
      return res.ok ? { ok: true, ...(res.data as object) } : res;
    }

    case "LIST_READY": {
      const res = await api("/api/extension/leads");
      return res.ok ? { ok: true, leads: Array.isArray(res.data) ? res.data : [] } : res;
    }

    case "FETCH_KIT": {
      if (!LEAD_ID.test(msg.leadId)) return { ok: false, error: "Unknown application." };
      const res = await api(`/api/extension/leads/${msg.leadId}/kit`);
      return res.ok ? { ok: true, kit: res.data } : res;
    }

    case "MARK_SUBMITTED": {
      if (!LEAD_ID.test(msg.leadId)) return { ok: false, error: "Unknown application." };
      const res = await api(`/api/extension/leads/${msg.leadId}/submitted`, {
        method: "POST",
        body: JSON.stringify({ submissionMethod: msg.method }),
      });
      return res.ok ? { ok: true, ...(res.data as object) } : res;
    }

    /* activeTab: the popup was just opened by the owner on this tab, which
       grants temporary access to it. That is the only way the helper reaches
       company career sites; the extension holds no host access to them. */
    case "INJECT_ASSIST": {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !/^https:\/\//.test(tab.url ?? "")) return { ok: false, error: "Open the application form in this tab first." };
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["dist/assist.js"] });
      return { ok: true };
    }

    case "ADD_JOB": {
      const auth = await getAuth();
      if (!auth) return { ok: false, error: "Not signed in" };

      const res = await fetch(`${API_BASE}/api/extension/jobs`, {
        method:  "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${auth.token}`,
        },
        body: JSON.stringify(msg.job),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.status === 401) {
        await clearAuth();
        return { ok: false, error: "Session expired — please sign in again", authExpired: true };
      }
      if (res.status === 409) {
        return { ok: false, error: "duplicate", existing: data.existing };
      }
      if (!res.ok) return { ok: false, error: (data.error as string) ?? "Failed to save" };

      return { ok: true, id: (data._id as string) ?? "" };
    }
  }
}
