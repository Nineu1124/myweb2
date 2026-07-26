/**
 * Behavioural tests for app/_lib/ship-log.ts — the four scenarios the manual
 * names (first visit / reload / private mode / corrupted data) plus the
 * whitelist and clear contracts.
 *
 * The module holds per-page-load session state at module scope, so each
 * scenario imports a FRESH copy via a cache-busting query and swaps the
 * `window` mock underneath it. The module reads window.* lazily (a documented
 * constraint: it is imported by components that are pre-rendered at build
 * time), which is what makes this possible.
 */
import assert from "node:assert/strict";
import test from "node:test";

const MODULE_URL = new URL("../app/_lib/ship-log.ts", import.meta.url).href;
let importCounter = 0;

function makeStorage({ throwOnSet = false, throwOnGet = false } = {}) {
  const map = new Map();
  return {
    map,
    getItem(key) {
      if (throwOnGet) throw new Error("storage blocked");
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (throwOnSet) throw new Error("quota / private mode");
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

function makeWindow(options = {}) {
  return {
    localStorage: makeStorage(options.local),
    sessionStorage: makeStorage(options.session),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return true;
    },
  };
}

async function freshShipLog(win) {
  globalThis.window = win;
  // Event constructor is used by emitChange; node has one globally.
  importCounter += 1;
  return import(`${MODULE_URL}?instance=${importCounter}`);
}

test("first visit: clean storage yields an internally consistent snapshot", async () => {
  const win = makeWindow();
  const log = await freshShipLog(win);
  const snap = log.registerVisit();

  assert.equal(snap.available, true);
  assert.equal(snap.visits, 1);
  assert.equal(snap.previousVisit, null);
  assert.equal(snap.daysSince, null);
  assert.deepEqual(snap.sectionsSeen, []);
  assert.equal(snap.eggFound, false);
  // And it actually persisted as one atomic JSON blob.
  const raw = win.localStorage.map.get(log.LOG_KEY);
  assert.ok(raw, "log was not written");
  assert.equal(JSON.parse(raw).visits, 1);
});

test("reload in the same tab does not inflate the count", async () => {
  const win = makeWindow();
  const first = await freshShipLog(win);
  first.registerVisit();

  // Same window (same sessionStorage marker), new page load = fresh module.
  const reload = await freshShipLog(win);
  const snap = reload.registerVisit();
  assert.equal(snap.visits, 1, "a reload counted as a second visit");
});

test("a later visit in a new tab session increments and reports the gap", async () => {
  const win = makeWindow();
  const first = await freshShipLog(win);
  first.registerVisit();

  // Age the stored record by 12 days, then arrive with a NEW sessionStorage.
  const raw = JSON.parse(win.localStorage.map.get(first.LOG_KEY));
  const twelveDays = 12 * 24 * 60 * 60 * 1000;
  raw.first -= twelveDays;
  raw.last -= twelveDays;
  win.localStorage.map.set(first.LOG_KEY, JSON.stringify(raw));
  win.sessionStorage.map.clear();

  const second = await freshShipLog(win);
  const snap = second.registerVisit();
  assert.equal(snap.visits, 2);
  assert.equal(snap.daysSince, 12);
});

test("private mode (setItem throws): degrades to first visit, never crashes", async () => {
  const win = makeWindow({ local: { throwOnSet: true }, session: { throwOnSet: true } });
  const log = await freshShipLog(win);
  const snap = log.registerVisit();

  assert.equal(snap.available, false, "must report that nothing will persist");
  assert.equal(snap.visits, 1);
  assert.equal(snap.previousVisit, null);
  // Marks and clears must be no-ops, not exceptions.
  log.markPort("about");
  log.markEggFound();
  log.clearShipLog();
});

test("corrupted data is discarded on sight, never rendered", async () => {
  const cases = [
    "not json at all",
    '{"v":1,"first":"soon","last":0,"visits":1}', // wrong types
    '{"v":2,"first":1,"last":2,"visits":1}', // future schema
    `{"v":1,"first":${Date.now() + 86400000 * 30},"last":${Date.now() + 86400000 * 31},"visits":3,"seen":[]}`, // clock says tomorrow
    '{"v":1,"first":1600000000000,"last":1500000000000,"visits":3,"seen":[]}', // last before first
    '{"v":1,"first":1758000000000,"last":1758000000000,"visits":0,"seen":[]}', // zero visits
  ];
  for (const junk of cases) {
    const win = makeWindow();
    win.localStorage.map.set("nineu.ship-log.v1", junk);
    const log = await freshShipLog(win);
    const snap = log.registerVisit();
    assert.equal(snap.visits, 1, `junk survived: ${junk.slice(0, 40)}`);
    assert.equal(snap.previousVisit, null, `junk produced a gap: ${junk.slice(0, 40)}`);
  }
});

test("port whitelist: tampered port ids never reach a snapshot", async () => {
  const now = Date.now();
  const win = makeWindow();
  win.localStorage.map.set(
    "nineu.ship-log.v1",
    JSON.stringify({
      v: 1,
      first: now - 86400000,
      last: now - 86400000,
      visits: 2,
      seen: ["about", "<img onerror=x>", "projects", "bogus"],
      port: "javascript:alert(1)",
      egg: false,
    }),
  );
  const log = await freshShipLog(win);
  const snap = log.registerVisit();
  assert.deepEqual(snap.sectionsSeen, ["about", "projects"]);
  assert.equal(snap.lastPort, null, "a non-whitelisted port leaked through");
});

test("markPort accumulates without duplicates and flips allSectionsSeen", async () => {
  const win = makeWindow();
  const log = await freshShipLog(win);
  log.registerVisit();
  for (const port of ["about", "about", "projects", "notes", "contact", "soup"]) {
    log.markPort(port);
  }
  const snap = log.readShipLog();
  assert.equal(snap.sectionsSeen.length, 4, "duplicate or missing section marks");
  assert.equal(snap.allSectionsSeen, true);
  assert.equal(snap.lastPort, "soup");
});

test("clear wipes the record and suppresses re-writes for the page load", async () => {
  const win = makeWindow();
  const log = await freshShipLog(win);
  log.registerVisit();
  log.markEggFound();
  assert.equal(log.readShipLog().eggFound, true);

  log.clearShipLog();
  assert.equal(log.isShipLogCleared(), true);
  assert.equal(win.localStorage.map.has(log.LOG_KEY), false, "record still on disk");
  const snap = log.readShipLog();
  assert.equal(snap.visits, 1);
  assert.equal(snap.eggFound, false);

  // A route change after clearing must not resurrect the log.
  log.markPort("about");
  assert.equal(win.localStorage.map.has(log.LOG_KEY), false, "clear was silently undone");
});

test("egg flag round-trips and survives a reload", async () => {
  const win = makeWindow();
  const first = await freshShipLog(win);
  first.registerVisit();
  first.markEggFound();

  const reload = await freshShipLog(win);
  assert.equal(reload.registerVisit().eggFound, true);
});
