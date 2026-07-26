"use client";

import { useEffect } from "react";
import { useAccessTransition } from "./AccessTransitionContext";

// Rendered by transition destinations: releases the grid transition as soon
// as the page mounts instead of waiting for the watchdog timeout. A no-op on
// direct visits (markTargetReady only acts during the routing phase).
export default function RouteReady() {
  const { markTargetReady } = useAccessTransition();

  useEffect(() => {
    markTargetReady();
  }, [markTargetReady]);

  return null;
}
