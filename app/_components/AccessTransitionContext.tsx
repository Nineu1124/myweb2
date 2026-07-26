"use client";

import { createContext, useContext } from "react";
import type { WorldId } from "./worlds";

export type AccessTransitionPhase =
  | "idle"
  | "seal"
  | "loading"
  | "routing"
  | "release";

/**
 * The on-screen thing the visitor actually clicked. The jump carries it to the
 * destination, which is what makes navigation read as travel rather than as a
 * page swap — without this the transition is just a wipe.
 */
export type TransitOrigin = {
  /** Viewport rect of the clicked element at click time. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Optional sprite to carry (planet artwork). */
  sprite?: string;
};

/**
 * Destination of an in-progress jump. Timing and chrome are identical for
 * every target — only the carried sprite differs, because that is the whole
 * point of the continuity.
 */
export type TransitTarget = {
  href: string;
  label: string;
  origin?: TransitOrigin;
};

export type AccessTransitionContextValue = {
  phase: AccessTransitionPhase;
  busy: boolean;
  worldId: WorldId;
  target: TransitTarget | null;
  /** Route to the archive of a world through the grid transition. */
  beginAccess: (worldId: WorldId) => void;
  /** Route anywhere through the grid transition. */
  beginTransit: (target: TransitTarget) => void;
  markTargetReady: () => void;
};

export const AccessTransitionContext =
  createContext<AccessTransitionContextValue | null>(null);

export function useAccessTransition() {
  const value = useContext(AccessTransitionContext);
  if (!value) {
    throw new Error("useAccessTransition must be used inside AccessTransitionProvider");
  }
  return value;
}
