"use client";

import { useEffect, useState } from "react";
import { observerFromTimeZone, skyState, type SkyState } from "../_lib/sky";

/**
 * The cockpit's honest instrument.
 *
 * Everything here is computed from the visitor's actual clock and time zone:
 * which way the celestial sphere is really turned right now, whether it is
 * really day where they are, and how full the moon really is tonight. It used
 * to read "航向 // 112.4°", a number that was never true of anything.
 *
 * Recomputed once a minute, never per frame — the sky turns 0.25° per minute,
 * which is a quarter of a pixel on this canvas.
 */
export default function SkyReadout() {
  const [sky, setSky] = useState<SkyState | null>(null);

  useEffect(() => {
    const observer = observerFromTimeZone();
    const update = () => setSky(skyState(new Date(), observer));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Nothing is rendered on the server or on the first client pass, so there is
  // no hydration mismatch to have.
  if (!sky) return null;

  const moonPercent = Math.round(sky.moonIlluminated * 100);
  // Time-zone-derived observers come in two grades. When the zone missed the
  // lookup table the coordinates are continent-level guesses: printing a
  // decimal sun altitude and a day/night verdict from them would be exactly
  // the fake precision this readout replaced. The moon's phase needs no
  // observer at all, so it is always safe to state.
  const rough = sky.observer.approximate === true;

  // Not aria-hidden any more: it used to be decoration, and decoration is all
  // "航向 // 112.4°" ever was. These are real readings, so let them be read.
  // Only the tick marks stay hidden.
  return (
    <div className="flight-heading">
      <small>
        天球 // {rough ? `约 ${Math.round(sky.siderealAngle)}` : sky.siderealAngle.toFixed(1)}°
        {" · "}
        {sky.observer.label}
      </small>
      <span aria-hidden="true">
        {Array.from({ length: 13 }, (_, index) => (
          <i key={index} />
        ))}
      </span>
      <strong>
        {rough
          ? `${sky.moonName} ${moonPercent}%`
          : `${sky.phaseLabel} · 日高度 ${sky.sunAltitude.toFixed(1)}° · ${sky.moonName} ${moonPercent}%`}
      </strong>
    </div>
  );
}
