"use client";

import { useSyncExternalStore } from "react";
import { decode, punch, TICKET_KEY, type Ticket } from "../_lib/tickets";

const eventName = "nineu:tickets";
let memory: number | undefined;
const VOLATILE = 8;
const TAB = 16;
function status() {
  if (memory !== undefined) return memory | VOLATILE;
  let saved = 0;
  try {
    saved = decode(window.localStorage.getItem(TICKET_KEY));
  } catch {
    /* Try the current tab. */
  }
  try {
    const tab = decode(window.sessionStorage.getItem(TICKET_KEY));
    if (tab) return tab | saved | TAB;
  } catch {
    /* Restricted webview. */
  }
  return saved;
}
function subscribe(listener: () => void) {
  const sync = (e: StorageEvent) => {
    if (e.key === null || e.key === TICKET_KEY) listener();
  };
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", sync);
  window.addEventListener("pageshow", listener);
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", sync);
    window.removeEventListener("pageshow", listener);
  };
}
export function useTickets() {
  const snapshot = useSyncExternalStore(subscribe, status, () => 0);
  return {
    mask: snapshot & 7,
    temporary: !!(snapshot & VOLATILE),
    sessionOnly: !!(snapshot & TAB),
  };
}
function persist(store: "localStorage" | "sessionStorage", mask: number) {
  try {
    const storage = window[store];
    if (mask === 0) storage.removeItem(TICKET_KEY);
    else storage.setItem(TICKET_KEY, String(mask));
    return decode(storage.getItem(TICKET_KEY)) === mask;
  } catch {
    return false;
  }
}
function write(mask: number) {
  const saved = persist("localStorage", mask);
  const tab = persist("sessionStorage", saved ? 0 : mask);
  memory = saved || tab ? undefined : mask;
  window.dispatchEvent(new Event(eventName));
  return (saved || tab) && (status() & 7) === mask;
}
export const collect = (ticket: Ticket) => write(punch(status() & 7, ticket));
export const clearTickets = () => write(0);
export function TicketStub({ number, children }: { number: string; children: React.ReactNode }) {
  const { temporary, sessionOnly } = useTickets();
  return (
    <>
      <div className="stub">
        <span>NO. {number}</span>
        <b>{children}</b>
        <i aria-hidden="true" />
      </div>
      {sessionOnly && <p>票根仅在当前标签页内有效。</p>}
      {temporary && <p>浏览器没有保存这张票。离开本页后，它可能消失。</p>}
    </>
  );
}
