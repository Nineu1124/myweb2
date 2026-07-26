"use client";

import { useSyncExternalStore } from "react";
import { readShipLog, subscribeShipLog } from "../_lib/ship-log";

/**
 * A drifting ship still keeps its log. Shown only when this browser actually
 * has a log to speak of — a first-time visitor who lands straight on a broken
 * link should not be told about a record that does not exist.
 *
 * Subscribed rather than copied into state: the server snapshot is null, which
 * is what the first client render returns too, so hydration has nothing to
 * disagree about.
 */
export default function LostLogNote() {
  const log = useSyncExternalStore(subscribeShipLog, readShipLog, () => null);

  if (!log?.available || log.visits < 1) return null;

  return (
    <p className="lost-log-note">
      本次迷航已记入日志
      <span aria-hidden="true">{" // "}</span>
      第 {log.visits} 次航行
    </p>
  );
}
