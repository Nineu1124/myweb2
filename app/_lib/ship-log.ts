/**
 * SHIP'S LOG — the only thing this site remembers about a visitor.
 *
 * Design constraints this file is built around:
 *
 * 1. ONE key, ONE atomic JSON blob. Splitting the log across several keys would
 *    let a partial eviction produce a contradictory state ("first visit, but you
 *    were here 40 days ago"). Written whole, read whole, discarded whole.
 *
 * 2. EVERY storage touch is wrapped. Safari private mode throws on setItem,
 *    some embedded webviews throw on the `localStorage` getter itself, and a
 *    thrown exception here would take the whole React tree down. Precedent:
 *    BootSequence.tsx / SignalNotice.tsx already do this for sessionStorage.
 *
 * 3. SAFARI ITP evicts all script-writable storage after 7 days without a
 *    first-party interaction. A returning Safari visitor on day 8 is, to us,
 *    indistinguishable from a new one — and that is fine. The failure mode is
 *    "the log starts over", never "the log is wrong". Everything below is
 *    written so the only two possible states are `absent` (-> first visit) and
 *    `internally consistent`. Anything else is deleted on sight.
 *
 * 4. NO window access at module scope — this file is imported by client
 *    components that are pre-rendered into static HTML at build time.
 *
 * Nothing here is sent anywhere. There is no network call in this module and
 * there never should be.
 */

import {
  SECTION_IDS,
  SECTIONS,
  type SectionId,
} from "./site-content.ts";

export { SECTION_IDS };
export type { SectionId };

export const LOG_KEY = "nineu.ship-log.v1";
export const SESSION_KEY = "nineu.ship-log.session.v1";
export const SHIP_LOG_EVENT = "nineu:ship-log";

const DAY = 86_400_000;

/** A record claiming to predate the ship is corrupt, not nostalgic. */
const EPOCH_FLOOR = Date.UTC(2024, 0, 1);

/** Tolerance for a clock that runs a little fast. Beyond this the record is junk. */
const FUTURE_SLACK = DAY;

/**
 * Fallback only: if sessionStorage is unavailable but localStorage works, two
 * page loads inside this window count as one visit. Deliberately conservative —
 * undercounting is honest, counting every reload as a visit is a lie.
 */
const SESSION_FALLBACK_WINDOW = 20 * 60_000;

/** Sanity ceiling. A count past this is tampered or garbage. */
const MAX_VISITS = 100_000;

export const WORLD_IDS = ["soup", "horizon", "fog", "chess"] as const;

export type ArchiveWorldId = (typeof WORLD_IDS)[number];
export type PortId = SectionId | ArchiveWorldId;

/**
 * Only ids in this table are ever stored or rendered. Storage is user- and
 * attacker-writable, so the last-port label the HUD prints is looked up here
 * rather than read out of localStorage — a tampered value can never reach the
 * DOM as text.
 */
export const PORT_LABELS: Record<PortId, string> = {
  about: `${SECTIONS.about.title} / 身份节点`,
  projects: `${SECTIONS.projects.title} / 原型舱`,
  notes: `${SECTIONS.notes.title} / 记忆档案`,
  contact: `${SECTIONS.contact.title} / 通信信道`,
  soup: "宇宙汤 / W-01",
  horizon: "地平世界 / W-02",
  fog: "迷雾中古 / W-03",
  chess: "棋盘室 / W-04",
};

const PORT_SET = new Set<string>(Object.keys(PORT_LABELS));
const SECTION_SET = new Set<string>(SECTION_IDS);

function isPortId(value: unknown): value is PortId {
  return typeof value === "string" && PORT_SET.has(value);
}

function isSectionId(value: PortId): value is SectionId {
  return SECTION_SET.has(value);
}

/** The persisted shape. Kept short — rewritten on every port call. */
type StoredLog = {
  v: 1;
  /** First time this browser was seen, ms epoch. */
  first: number;
  /** Start of the most recent visit, ms epoch. Never bumped by route changes. */
  last: number;
  /** Visits (sessions), always >= 1. */
  visits: number;
  /** Ports called at, deduped. Sections and archive worlds both live here. */
  seen: PortId[];
  /** Most recent port of call. */
  port: PortId | null;
  /** Whether the 1124 signal has been found. */
  egg: boolean;
};

/** What the UI reads. Always internally consistent, even when storage is dead. */
export type ShipLogSnapshot = {
  /** False when the browser refuses to persist. UI degrades to "first visit". */
  available: boolean;
  /** Always >= 1: the visit in progress counts. */
  visits: number;
  firstSeen: number;
  /** Start of the visit *before* this one. Null on a first visit. */
  previousVisit: number | null;
  /** Whole elapsed days since `previousVisit`. Null on a first visit. */
  daysSince: number | null;
  sectionsSeen: SectionId[];
  allSectionsSeen: boolean;
  lastPort: PortId | null;
  eggFound: boolean;
};

/* ------------------------------------------------------------------ *
 * Storage primitives — the only places that touch Web Storage.
 * ------------------------------------------------------------------ */

function readRawString(): string | null {
  try {
    return window.localStorage.getItem(LOG_KEY);
  } catch {
    // Private mode, blocked storage, or a hostile webview. Same answer: nothing.
    return null;
  }
}

function writeRawString(value: string): boolean {
  try {
    window.localStorage.setItem(LOG_KEY, value);
    return true;
  } catch {
    return false;
  }
}

function dropRawString(): void {
  try {
    window.localStorage.removeItem(LOG_KEY);
  } catch {
    // Already gone, or unreachable. Nothing to do either way.
  }
}

/**
 * Probes whether localStorage can actually hold a value. Safari's private mode
 * has historically exposed a working `localStorage` object whose setItem threw,
 * so the presence of the API proves nothing.
 */
function storageWritable(): boolean {
  try {
    const probe = `${LOG_KEY}.probe`;
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ *
 * Validation — the guarantee that we never render a contradiction.
 * ------------------------------------------------------------------ */

function finiteInt(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.floor(value) : null;
}

/**
 * Returns a trustworthy record, or null meaning "treat this browser as new".
 * Every rejection path is a real thing that happens in the wild: a partially
 * evicted value, a schema from a future build, a system clock dragged forwards
 * or backwards, someone editing localStorage by hand.
 */
function parseStored(raw: string | null, now: number): StoredLog | null {
  if (!raw) return null;

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;

  const record = input as Record<string, unknown>;
  if (record.v !== 1) return null;

  const first = finiteInt(record.first);
  const last = finiteInt(record.last);
  const visits = finiteInt(record.visits);
  if (first === null || last === null || visits === null) return null;

  // Clock sanity. A log from before the site existed, or from tomorrow, is junk.
  const ceiling = now + FUTURE_SLACK;
  if (first < EPOCH_FLOOR || first > ceiling) return null;
  if (last < first || last > ceiling) return null;
  if (visits < 1 || visits > MAX_VISITS) return null;

  const seen: PortId[] = [];
  if (Array.isArray(record.seen)) {
    for (const entry of record.seen) {
      if (isPortId(entry) && !seen.includes(entry)) seen.push(entry);
    }
  }

  return {
    v: 1,
    first,
    last,
    visits,
    seen,
    port: isPortId(record.port) ? record.port : null,
    egg: record.egg === true,
  };
}

function persist(next: StoredLog): boolean {
  return writeRawString(JSON.stringify(next));
}

/* ------------------------------------------------------------------ *
 * Session state — held in the module so an SPA route change is not a visit.
 * ------------------------------------------------------------------ */

/** Set once per page load. A client-side navigation reuses it verbatim. */
let sessionPrevious: number | null = null;
/**
 * The visit number this page load belongs to, fixed the moment the visit
 * opens. Without it, another tab's registerVisit fires a `storage` event here
 * and the line the reader is looking at rewrites itself from 首次靠港 to
 * 第 2 次靠港 — a count that belongs to a different visit. Ports and the egg
 * still update live (they are monotonic and cannot contradict); the count
 * may not.
 */
let sessionVisits: number | null = null;
let sessionRegistered = false;

/**
 * Set by clearShipLog(). Suppresses all writes for the rest of the page load,
 * so "clear" is not silently undone by the next route change.
 */
let suppressed = false;

/**
 * Set when a write fails after the probe said storage was usable (a real quota
 * ceiling, hit on the actual payload). From then on this page load reads from
 * memory, so the readout cannot flip between the saved and unsaved counts
 * mid-session. It just will not survive a reload — which `available` reports.
 */
let memoryLog: StoredLog | null = null;
let persistFailed = false;

/**
 * readShipLog() is a `useSyncExternalStore` getSnapshot: React calls it on
 * every render and compares with Object.is, so it MUST return the same object
 * until something actually changes. Returning a fresh literal each call is an
 * infinite render loop. `revision` is bumped by every mutation, and the raw
 * string is compared as well so another tab's write invalidates the cache too.
 */
let revision = 0;
let cachedRevision = -1;
let cachedRaw: string | null = null;
let cachedSnapshot: ShipLogSnapshot | null = null;

function emitChange(): void {
  revision += 1;
  try {
    window.dispatchEvent(new Event(SHIP_LOG_EVENT));
  } catch {
    // Event constructor unavailable in a very old engine: the readout just
    // will not live-update within this page load. Harmless.
  }
}

/**
 * Decides whether this page load starts a new visit.
 *
 * sessionStorage is per-tab and dies with the tab, which is exactly the
 * definition of "a visit" we want. The marker holds the *previous* visit's
 * timestamp, so a reload inside the same tab re-renders the identical line
 * instead of collapsing to "今日内再次抵达" one second after it said
 * "距上次 12 天" — that flip is precisely the contradiction to avoid.
 */
function openSession(
  stored: StoredLog | null,
  now: number,
): { fresh: boolean; previous: number | null } {
  let sessionOk = true;
  let marker: string | null = null;

  try {
    marker = window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    sessionOk = false;
  }

  if (sessionOk && marker !== null) {
    // Same tab, already counted. Reuse the previous-visit stamp we recorded.
    const previous = Number(marker);
    return {
      fresh: false,
      previous: Number.isFinite(previous) && previous > 0 && previous <= now ? previous : null,
    };
  }

  if (!sessionOk) {
    // No per-tab marker available. Fall back to a time window so a reload does
    // not inflate the count. Errs toward undercounting on purpose.
    if (stored && now - stored.last < SESSION_FALLBACK_WINDOW) {
      return { fresh: false, previous: null };
    }
    return { fresh: true, previous: stored ? stored.last : null };
  }

  const previous = stored ? stored.last : null;
  try {
    window.sessionStorage.setItem(SESSION_KEY, previous === null ? "0" : String(previous));
  } catch {
    // Marker could not be written; the fallback window above covers the reload.
  }
  return { fresh: true, previous };
}

function snapshotFrom(
  stored: StoredLog | null,
  previous: number | null,
  visits: number | null,
  available: boolean,
  now: number,
): ShipLogSnapshot {
  if (!stored) {
    // Storage unavailable, ITP-evicted, or corrupt — all present as a clean
    // arrival. This is the single degraded state, and it is a valid one.
    return {
      available,
      visits: 1,
      firstSeen: now,
      previousVisit: null,
      daysSince: null,
      sectionsSeen: [],
      allSectionsSeen: false,
      lastPort: null,
      eggFound: false,
    };
  }

  const sectionsSeen = stored.seen.filter(isSectionId);
  // A previous stamp newer than now means the clock moved; show no gap rather
  // than a negative or absurd one.
  const usablePrevious =
    previous !== null && previous >= EPOCH_FLOOR && previous <= now ? previous : null;

  return {
    available,
    // Pinned to this page load's visit, so another tab cannot rewrite it.
    visits: visits ?? stored.visits,
    firstSeen: stored.first,
    previousVisit: usablePrevious,
    daysSince: usablePrevious === null ? null : Math.floor((now - usablePrevious) / DAY),
    sectionsSeen,
    allSectionsSeen: SECTION_IDS.every((id) => sectionsSeen.includes(id)),
    lastPort: stored.port,
    eggFound: stored.egg,
  };
}

/* ------------------------------------------------------------------ *
 * Public API — call from an effect, never during render.
 * ------------------------------------------------------------------ */

/**
 * Counts this page load as a visit if it is the first one in this tab session,
 * and returns the resulting snapshot. Idempotent for the lifetime of the page
 * load, so every component may call it and a client-side route change is free.
 */
export function registerVisit(): ShipLogSnapshot {
  if (suppressed || sessionRegistered) return readShipLog();

  const now = Date.now();
  sessionRegistered = true;

  if (!storageWritable()) {
    sessionPrevious = null;
    sessionVisits = 1;
    persistFailed = true;
    memoryLog = null;
    emitChange();
    return readShipLog();
  }

  const stored = parseStored(readRawString(), now);
  const { fresh, previous } = openSession(stored, now);
  sessionPrevious = previous;

  if (!fresh && stored) {
    sessionVisits = stored.visits;
    emitChange();
    return readShipLog();
  }

  const next: StoredLog = stored
    ? { ...stored, last: now, visits: Math.min(stored.visits + 1, MAX_VISITS) }
    : { v: 1, first: now, last: now, visits: 1, seen: [], port: null, egg: false };
  sessionVisits = next.visits;

  // A failed write is not a failed visit. Pin the record in memory so every
  // read this page load agrees; `available: false` tells the panel it will not
  // survive, which is the honest thing to show.
  if (!persist(next)) {
    persistFailed = true;
    memoryLog = next;
  }
  emitChange();
  return readShipLog();
}

/**
 * The store's getSnapshot. Memoized on (revision, raw string) so React sees a
 * stable reference between renders — see the note on `revision` above.
 */
export function readShipLog(): ShipLogSnapshot {
  const raw = suppressed ? null : readRawString();
  if (cachedSnapshot !== null && cachedRevision === revision && cachedRaw === raw) {
    return cachedSnapshot;
  }

  const now = Date.now();
  const stored = suppressed ? null : (memoryLog ?? parseStored(raw, now));

  cachedRevision = revision;
  cachedRaw = raw;
  cachedSnapshot = snapshotFrom(
    stored,
    sessionPrevious,
    sessionVisits,
    stored !== null && !persistFailed,
    now,
  );
  return cachedSnapshot;
}

/** The record this page load is working from, memory-pinned copy included. */
function currentStored(now: number): StoredLog | null {
  return memoryLog ?? parseStored(readRawString(), now);
}

/** Records a port of call. Safe to call on every route mount. */
export function markPort(port: PortId): void {
  if (suppressed || !isPortId(port)) return;
  if (!sessionRegistered) registerVisit();
  if (suppressed) return;

  const stored = currentStored(Date.now());
  if (!stored) return;
  if (stored.port === port && stored.seen.includes(port)) return;

  const seen = stored.seen.includes(port) ? stored.seen : [...stored.seen, port];
  // NOTE: `last` is deliberately untouched. It marks the start of the visit,
  // not the last thing that happened — bumping it here would erase the gap the
  // next visit needs in order to say "距上次 N 天".
  const next: StoredLog = { ...stored, port, seen };
  if (!persist(next)) {
    persistFailed = true;
    memoryLog = next;
  } else {
    // The write landed. Drop the memory pin and stop reporting the record as
    // unsaveable — otherwise the panel keeps saying it will not be saved
    // about a record that is now on disk.
    memoryLog = null;
    persistFailed = false;
  }
  emitChange();
}

/** Records that the 1124 signal was found. */
export function markEggFound(): void {
  if (suppressed) return;
  if (!sessionRegistered) registerVisit();
  if (suppressed) return;

  const stored = currentStored(Date.now());
  if (!stored || stored.egg) return;

  const next: StoredLog = { ...stored, egg: true };
  if (!persist(next)) {
    persistFailed = true;
    memoryLog = next;
  } else {
    // The write landed. Drop the memory pin and stop reporting the record as
    // unsaveable — otherwise the panel keeps saying it will not be saved
    // about a record that is now on disk.
    memoryLog = null;
    persistFailed = false;
  }
  emitChange();
}

/**
 * Wipes the log. Also drops the session marker and suppresses further writes
 * for the rest of this page load — otherwise the very next route change would
 * quietly rebuild the record the visitor just asked us to forget.
 */
export function clearShipLog(): void {
  suppressed = true;
  sessionRegistered = true;
  sessionVisits = null;
  sessionPrevious = null;
  memoryLog = null;
  persistFailed = false;
  dropRawString();
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Already gone or unreachable.
  }
  emitChange();
}

/** True once clearShipLog() has run in this page load. */
export function isShipLogCleared(): boolean {
  return suppressed;
}

/** Same-tab writes and other-tab clears both refresh the readout. */
export function subscribeShipLog(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    // key === null is a whole-store clear() from another tab.
    if (event.key === null || event.key === LOG_KEY) onChange();
  };
  window.addEventListener(SHIP_LOG_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SHIP_LOG_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/* ------------------------------------------------------------------ *
 * Copy. Kept here so every surface says the same thing, and so the
 * no-fake-precision rules live next to the data that could break them.
 * ------------------------------------------------------------------ */

/**
 * Elapsed time, deliberately vague at the edges. Days only — never hours or
 * minutes, which would imply a precision this log has no business claiming.
 * Long gaps collapse into bands, so a wrong system clock can never render
 * "距上次 19710 天".
 */
export function describeGap(days: number | null): string | null {
  if (days === null || days < 0) return null;
  if (days === 0) return "今日内再次抵达";
  if (days <= 30) return `距上次 ${days} 天`;
  if (days < 365) return `距上次约 ${Math.max(1, Math.round(days / 30))} 个月`;
  return "距上次超过一年";
}

export type ShipLogHeadline = { tag: string; text: string; label: string };

/**
 * The one line the HUD prints. Priority runs rarest-first, so the log reports
 * the most interesting true thing it knows.
 *
 * Tone rules, non-negotiable:
 *  - the ship keeps the record, not "we". No "我们记得你", no second person.
 *  - it reports port calls and nothing else. It never claims to know who is
 *    reading, where they are, or what they liked.
 *  - when storage failed, it says 首次靠港 — the honest reading of an empty log.
 */
export function shipLogHeadline(log: ShipLogSnapshot): ShipLogHeadline {
  const visits = Math.max(1, log.visits);

  if (log.eggFound) {
    return {
      tag: "W-00",
      text: `第 ${visits} 次靠港 · W-00 信标在册`,
      label: `航行日志：第 ${visits} 次靠港，W-00 信标已在册`,
    };
  }

  if (log.allSectionsSeen) {
    return {
      tag: "LOG",
      text: `第 ${visits} 次靠港 · 四座星球均已登陆`,
      label: `航行日志：第 ${visits} 次靠港，四座星球均已登陆`,
    };
  }

  if (visits <= 1) {
    return {
      tag: "LOG",
      text: "首次靠港 · 本地坐标已建立",
      label: "航行日志：首次靠港，本地坐标已建立",
    };
  }

  const gap = describeGap(log.daysSince);

  if (visits === 2) {
    const tail = gap && log.daysSince !== null && log.daysSince > 0 ? gap : "航线已记入";
    return { tag: "LOG", text: `第 2 次靠港 · ${tail}`, label: `航行日志：第 2 次靠港，${tail}` };
  }

  const tail = gap ?? "航线已记入";
  return {
    tag: "LOG",
    text: `第 ${visits} 次靠港 · ${tail}`,
    label: `航行日志：第 ${visits} 次靠港，${tail}`,
  };
}

/** Ship-time date, matching the HUD's Asia/Hong_Kong readouts. */
export function formatLogDate(timestamp: number): string {
  try {
    const parts = new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Hong_Kong",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(timestamp));
    const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "--";
    return `${pick("year")}.${pick("month")}.${pick("day")}`;
  } catch {
    return "----.--.--";
  }
}
