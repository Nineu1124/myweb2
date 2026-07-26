"use client";

import { useEffect } from "react";
import { markPort, type PortId } from "../_lib/ship-log";

/**
 * Records a port of call from a server-rendered page. Renders nothing, touches
 * storage only inside the effect, so SectionShell stays a server component and
 * the static export is unaffected.
 */
export default function ShipLogMark({ port }: { port: PortId }) {
  useEffect(() => {
    markPort(port);
  }, [port]);

  return null;
}
