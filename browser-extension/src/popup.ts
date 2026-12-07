const APP_URL = "https://trackmyself.webarden.tech";

/* A module, not a classic script: top-level names like `status` and `open`
   would otherwise collide with window globals. */
export {};

type AuthReply = { ok?: boolean; user?: { name?: string; email?: string } };

const dot = document.getElementById("dot");
const status = document.getElementById("status");
const open = document.getElementById("open") as HTMLAnchorElement | null;
const google = document.getElementById("google") as HTMLAnchorElement | null;
const assist = document.getElementById("assist") as HTMLAnchorElement | null;
const assistNote = document.getElementById("assist-note");

assist?.addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime
    .sendMessage({ type: "INJECT_ASSIST" })
    .then((reply: { ok?: boolean; error?: string }) => {
      if (reply?.ok) window.close();
      else if (assistNote) assistNote.textContent = reply?.error ?? "Could not open the helper on this page.";
    })
    .catch(() => {
      if (assistNote) assistNote.textContent = "Could not open the helper on this page.";
    });
});

google?.addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime.sendMessage({ type: "OPEN_CONNECT" }).finally(() => window.close());
});

if (open) open.href = `${APP_URL}/me/applications`;

const runner = document.getElementById("runner");
const run = document.getElementById("run") as HTMLAnchorElement | null;
const pages = document.getElementById("pages") as HTMLSelectElement | null;
const runStatus = document.getElementById("run-status");

type RunStatus = { running: boolean; done: number; total: number; created: number; known: number; note: string; at: number };

function describeRun(s: RunStatus | undefined): string | null {
  if (!s) return null;
  if (s.running) return `Running: ${s.done} of ${s.total} searches done, ${s.created} new so far.`;
  if (Date.now() - s.at > 6 * 60 * 60_000) return null;
  return `Last run: ${s.done} of ${s.total} searches, ${s.created} new, ${s.known} already known${s.note ? ` (${s.note})` : ""}.`;
}

chrome.storage.local.get(["tm_pages", "tm_run_status"]).then((r) => {
  if (pages) pages.value = String(Math.min(5, Math.max(1, Number(r.tm_pages ?? 3) || 3)));
  const text = describeRun(r.tm_run_status as RunStatus | undefined);
  if (text && runStatus) runStatus.textContent = text;
}).catch(() => undefined);

pages?.addEventListener("change", () => {
  void chrome.storage.local.set({ tm_pages: Number(pages.value) });
});

run?.addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime
    .sendMessage({ type: "RUN_SAVED_SEARCHES" })
    .then((reply: { ok?: boolean; total?: number; error?: string }) => {
      if (!runStatus) return;
      runStatus.textContent = reply?.ok
        ? `Started ${reply.total} search${reply.total === 1 ? "" : "es"}. Tabs open and close on their own; keep the browser open.`
        : reply?.error ?? "Could not start.";
    })
    .catch(() => {
      if (runStatus) runStatus.textContent = "Could not start.";
    });
});

/* The background worker owns the token; the popup only reports what it says.
   A rejected message means the worker is asleep or reloading, which is not
   the same as being signed out, so it is worded as unknown rather than off. */
chrome.runtime
  .sendMessage({ type: "GET_AUTH" })
  .then((reply: AuthReply) => {
    if (reply?.ok && reply.user) {
      if (runner) runner.hidden = false;
      if (dot) dot.className = "dot ok";
      if (status) {
        status.textContent = reply.user.name || reply.user.email || "Signed in";
        status.classList.remove("muted");
      }
      return;
    }
    if (status) status.textContent = "Not signed in";
    if (google) google.hidden = false;
  })
  .catch(() => {
    if (status) status.textContent = "Not connected";
  });
