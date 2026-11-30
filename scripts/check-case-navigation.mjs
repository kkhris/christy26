import assert from "node:assert/strict";
import { createCaseNavigation } from "../src/navigation/caseNavigation.js";

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function scenario(overrides = {}) {
  const commits = [], recoveries = [], loads = [];
  let location = "/projects/wildlight/";
  const open = createCaseNavigation({
    isCurrent: () => true,
    checkSession: async () => true,
    preload: async href => { loads.push(href); },
    commit: href => { commits.push(href); location = href; },
    recover: href => recoveries.push(href),
    getLocation: () => location,
    ...overrides,
  });
  return { open, commits, recoveries, loads, leave: href => { location = href; } };
}

const loading = deferred();
const held = scenario({ preload: () => loading.promise });
const pending = held.open("/projects/blue-guardian/");
assert.deepEqual(held.commits, [], "retain the current route while the next module loads");
loading.resolve();
await pending;
assert.deepEqual(held.commits, ["/projects/blue-guardian/"]);

const checking = deferred();
const checked = scenario({ isCurrent: () => false, checkSession: () => checking.promise });
const waiting = checked.open("/projects/nus-iss/");
assert.deepEqual(checked.loads, [], "do not download private modules before session confirmation");
assert.deepEqual(checked.commits, []);
checking.resolve(true);
await waiting;
assert.deepEqual(checked.commits, ["/projects/nus-iss/"]);

const anonymous = scenario({ isCurrent: () => false, checkSession: async () => false });
await anonymous.open("/projects/ibm/");
assert.deepEqual(anonymous.loads, []);
assert.deepEqual(anonymous.commits, ["/unlock?next=%2Fprojects%2Fibm%2F"]);

const first = deferred(), second = deferred();
const racing = scenario({ preload: href => href.includes("ibm") ? first.promise : second.promise });
const oldClick = racing.open("/projects/ibm/");
const newClick = racing.open("/projects/nus-iss/");
first.resolve();
await oldClick;
assert.deepEqual(racing.commits, [], "an older click must not override the latest destination");
second.resolve();
await newClick;
assert.deepEqual(racing.commits, ["/projects/nus-iss/"]);

const abandoned = deferred();
const leaving = scenario({ preload: () => abandoned.promise });
const abandonedClick = leaving.open("/projects/ibm/");
leaving.leave("/");
abandoned.resolve();
await abandonedClick;
assert.deepEqual(leaving.commits, [], "do not pull the user back after they leave the current route");

const stale = scenario({ preload: async () => { throw new Error("Removed deployment chunk"); } });
await stale.open("/projects/ibm/");
assert.deepEqual(stale.commits, []);
assert.deepEqual(stale.recoveries, ["/projects/ibm/"], "recover stale deployment assets with a fresh document");

console.log("Case navigation checks passed: retain current route, auth gating, latest-click wins, cancellation and stale-asset recovery.");
