// Browser-session state lives only in the HttpOnly cookie and server database.
export const SESSION_CHANGED = "portfolio-session-changed";
let ready;
let checking;
let generation = 0;
let current = { authenticated: false };
let expiryTimer;
let lastActivitySent = 0;

function updateSession(session) {
  current = session?.authenticated ? session : { authenticated: false };
  clearTimeout(expiryTimer);
  if (current.authenticated) {
    // A check at the deadline never extends the session, including in background tabs.
    expiryTimer = setTimeout(() => { hasSession().catch(() => {}); }, Math.max(0, current.expiresAt - Date.now()) + 100);
  }
  window.dispatchEvent(new CustomEvent(SESSION_CHANGED, { detail: current }));
}

async function sessionRequest(path, method = "GET") {
  const version = generation;
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    ...(method === "POST" ? {
      headers: { "Content-Type": "application/json" },
      body: "{}",
      keepalive: true,
    } : {}),
  });
  if (!response.ok && response.status !== 401) throw new Error("Unable to check session");
  const result = await response.json();
  if (version !== generation) return current;
  updateSession(result);
  return current;
}

export function hasSession() {
  if (checking) return checking;
  const version = generation;
  const request = sessionRequest("/api/session")
    .then(result => !!result.authenticated)
    .catch(error => { if (version === generation) updateSession(null); throw error; })
    .finally(() => { if (checking === request) checking = null; });
  checking = request;
  return request;
}

// Only an in-memory UI hint from a server response. Every private request is
// still independently authorized by the gateway using the HttpOnly cookie.
export function isSessionCurrent() {
  return current.authenticated && current.expiresAt > Date.now() && current.absoluteExpiresAt > Date.now();
}

export function acceptSession(session) {
  generation++;
  checking = null;
  lastActivitySent = Date.now();
  updateSession(session);
}

function recordActivity(event) {
  if (event && !event.isTrusted) return;
  if (!current.authenticated || document.visibilityState !== "visible" || Date.now() - lastActivitySent < 60000) return;
  lastActivitySent = Date.now();
  sessionRequest("/api/activity", "POST").catch(() => {});
}

function isLegacyWorker(worker) {
  return worker && new URL(worker.scriptURL).pathname === "/portfolio-session-sw.js";
}

async function retireWorker() {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  for (const registration of registrations) {
    if (![registration.active, registration.waiting, registration.installing].some(isLegacyWorker)) continue;
    try {
      await registration.update();
      const worker = registration.installing || registration.waiting;
      if (worker && worker.state !== "activated" && worker.state !== "redundant") {
        await new Promise(resolve => {
          const finish = () => {
            clearTimeout(timer);
            worker.removeEventListener("statechange", changed);
            resolve();
          };
          const changed = () => {
            if (worker.state === "activated" || worker.state === "redundant") finish();
          };
          const timer = setTimeout(finish, 5000);
          worker.addEventListener("statechange", changed);
        });
      }
    } finally {
      await registration.unregister();
    }
  }
}

export function prepareSession() {
  return ready ||= (async () => {
    try {
      sessionStorage.removeItem("portfolio:tab-session:v1");
      sessionStorage.removeItem("portfolio:tab-navigation");
    } catch { /* Cookie authentication also works when Web Storage is blocked. */ }
    try {
      // Existing workers only receive an empty token during the retirement transition.
      navigator.serviceWorker?.addEventListener("message", event => {
        if (event.data?.type === "portfolio-token" && isLegacyWorker(event.source)) {
          event.ports[0]?.postMessage({ token: "" });
        }
      });
      // Worker retirement must not hold up cookie login or case rendering.
      retireWorker().catch(() => {});
    } catch { /* Cookie authentication must also work when workers are blocked. */ }
    for (const type of ["pointerdown", "keydown", "scroll"]) {
      document.addEventListener(type, recordActivity, { capture: true, passive: true });
    }
    const check = () => { hasSession().catch(() => {}); };
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") check();
    });
    if (await hasSession()) recordActivity();
  })();
}

export async function signOut() {
  // Invalidate pending UI checks before logout so late responses cannot restore the UI.
  generation++;
  checking = null;
  await sessionRequest("/api/logout", "POST");
  generation++;
  checking = null;
  updateSession(null);
}
