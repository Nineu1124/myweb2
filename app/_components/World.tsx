"use client";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import {
  configure,
  cue,
  defaultSound,
  listen,
  playbackState,
  quiet,
  subscribePlayback,
  type Sound,
} from "../_lib/score";
import { type Phase, timeOfDay, times } from "../_lib/light";
import { validBits } from "../_lib/memories";

type Journal = {
  time: Phase | "auto";
  affection: number;
  follows: boolean;
  endings: number;
  studies: number;
  screened: boolean;
  pinned: number;
  projected: boolean;
  song: number;
  volume: number;
  mode: Sound["mode"];
};
const initial: Journal = {
  time: "auto",
  affection: 0,
  follows: false,
  endings: 0,
  studies: 0,
  screened: false,
  pinned: -1,
  projected: false,
  ...defaultSound,
};
const key = "nineu.room.v1",
  soundKey = "nineu.sound.v1";
const blank = { ...initial, hour: 22, phase: "night" as Phase, temporary: false };
const World = createContext(blank);
export const useWorld = () => useContext(World);
export const usePlayback = () =>
  useSyncExternalStore(subscribePlayback, playbackState, () => "waiting" as const);
let current = blank,
  saved: Journal = initial;
const observers = new Set<() => void>();
function read() {
  for (const db of ["localStorage", "sessionStorage"] as const) {
    try {
      const raw = window[db].getItem(key);
      if (!raw) continue;
      const s = JSON.parse(raw);
      const bounded = (value: number, limit: number, fallback = 0) =>
        Number.isInteger(value) && value >= 0 && value <= limit ? value : fallback;
      saved = {
        ...saved,
        time: times.includes(s.time) ? s.time : "auto",
        affection: bounded(s.affection, 99),
        follows: s.follows === true,
        endings: validBits(s.endings, 7),
        studies: validBits(s.studies, 511),
        screened: s.screened === true,
        pinned: bounded(s.pinned, 11, -1),
        projected: s.projected === true && s.endings === 7,
        song: bounded(s.song, validBits(s.endings, 7) & 4 ? 2 : 1),
        volume: bounded(s.volume, 100, defaultSound.volume),
      };
      break;
    } catch {
      /* Keep going in restricted webviews or after an interrupted write. */
    }
  }
  for (const db of ["localStorage", "sessionStorage"] as const) {
    try {
      const mode = window[db].getItem(soundKey);
      if (mode === "all" || mode === "off" || mode === "fx") {
        saved = { ...saved, mode };
        break;
      }
    } catch {}
  }
}
function update(temporary = current.temporary) {
  const hour = new Date().getHours(),
    phase = saved.time === "auto" ? timeOfDay(hour) : saved.time;
  current = { ...saved, hour, phase, temporary };
  configure(saved, phase === "night");
  observers.forEach((notify) => notify());
}
export function remember(change: Partial<Journal>) {
  saved = { ...saved, ...change };
  const { mode, ...log } = saved;
  let temporary = true;
  for (const db of ["localStorage", "sessionStorage"] as const) {
    try {
      window[db].setItem(key, JSON.stringify(log));
      if (change.mode) window[db].setItem(soundKey, mode);
      temporary = false;
      break;
    } catch {}
  }
  update(temporary);
  if (change.mode || change.song !== undefined || change.volume !== undefined) listen();
}
function subscribe(notify: () => void) {
  observers.add(notify);
  return () => {
    observers.delete(notify);
  };
}
const snapshot = () => current;
export function WorldProvider({ children }: { children: ReactNode }) {
  const world = useSyncExternalStore(subscribe, snapshot, () => blank);
  useEffect(() => {
    let timeout = 0,
      lastTick = 0;
    function clock() {
      clearTimeout(timeout);
      if (document.hidden) return;
      update();
      const now = new Date();
      timeout = window.setTimeout(
        clock,
        3601000 - now.getMinutes() * 60000 - now.getSeconds() * 1000,
      );
    }
    function restore() {
      read();
      clock();
      if (saved.mode !== "off") listen();
    }
    function hide() {
      clearTimeout(timeout);
      quiet();
    }
    function visibility() {
      if (document.hidden) hide();
      else restore();
    }
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === soundKey || e.key === null) {
        if (e.newValue === null && e.key !== soundKey) saved = { ...initial, mode: saved.mode };
        if (e.newValue === null && e.key !== key) saved = { ...saved, mode: initial.mode };
        read();
        update();
      }
    }
    function hover(e: Event) {
      if (
        !(e.target instanceof Element) ||
        !e.target.closest(".choice,.object-key,.room-hit,.tape,.cat-call")
      )
        return;
      if (performance.now() - lastTick < 100) return;
      lastTick = performance.now();
      cue("tick");
    }
    function click(e: Event) {
      if (!(e.target instanceof Element)) return;
      const b = e.target.closest("button,a,summary,label");
      if (!b || b.closest("[data-own-sound]")) return;
      if (b.matches(".mode,.grid,.toggle")) cue("side");
      else if (b.closest(".strip-buttons,.dial-row,.midnight")) cue("spool");
      else if (b.matches(".moon")) cue("found");
      else cue("press");
    }
    restore();
    window.addEventListener("pageshow", restore);
    window.addEventListener("pagehide", hide);
    window.addEventListener("storage", sync);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("pointerdown", listen, true);
    document.addEventListener("pointerup", listen, true);
    document.addEventListener("keydown", listen, true);
    document.addEventListener("pointerover", hover);
    document.addEventListener("focusin", hover);
    document.addEventListener("click", click, true);
    return () => {
      hide();
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("storage", sync);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("pointerdown", listen, true);
      document.removeEventListener("pointerup", listen, true);
      document.removeEventListener("keydown", listen, true);
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("focusin", hover);
      document.removeEventListener("click", click, true);
    };
  }, []);
  return <World.Provider value={world}>{children}</World.Provider>;
}
