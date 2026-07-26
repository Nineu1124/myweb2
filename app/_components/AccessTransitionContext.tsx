"use client";

import { createContext, useContext } from "react";
import type { WorldId } from "./worlds";

export type AccessTransitionPhase =
  | "idle"
  | "seal"
  | "loading"
  | "routing"
  | "release";

export type AccessTransitionContextValue = {
  phase: AccessTransitionPhase;
  busy: boolean;
  worldId: WorldId;
  beginAccess: (worldId: WorldId) => void;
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
