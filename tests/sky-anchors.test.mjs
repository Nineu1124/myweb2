/**
 * Anchor tests for app/_lib/sky.ts — the values in AUTOPILOT.md Appendix D.
 * Every anchor was independently verified (textbook examples, NOAA cross-check,
 * eclipse instants). The rule they encode: change any formula in sky.ts and
 * this file must stay green before the change may be committed.
 */
import assert from "node:assert/strict";
import test from "node:test";

const sky = await import(new URL("../app/_lib/sky.ts", import.meta.url).href);

const within = (actual, expected, tolerance, label) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} ±${tolerance}, got ${actual}`,
  );
};

test("julian day of the J2000.0 epoch", () => {
  within(sky.julianDay(new Date("2000-01-01T12:00:00Z")), 2451545.0, 1e-6, "JD(J2000)");
});

test("GMST at the J2000.0 epoch matches Meeus", () => {
  within(
    sky.greenwichMeanSiderealTime(new Date("2000-01-01T12:00:00Z")),
    280.46061837,
    1e-4,
    "GMST(J2000)",
  );
});

test("solstice noon sun stands near the zenith on the tropic of cancer", () => {
  const sun = sky.sunPosition(new Date("2026-06-21T12:00:00Z"), 23.44, 0);
  // Geometric altitude; the residual ~0.4 deg is the equation of time — noon UT
  // is not local apparent noon. Anchor measured at 89.58.
  within(sun.altitude, 90, 1.0, "solstice altitude");
  within(sun.declination, 23.44, 0.1, "solstice declination");
});

test("full moon at the 2026-01-03 instant is fully illuminated", () => {
  within(sky.moonPhase(new Date("2026-01-03T10:03:00Z")).illuminated, 1.0, 0.03, "full moon");
});

test("new moon at the 2026-01-18 instant is dark", () => {
  within(sky.moonPhase(new Date("2026-01-18T19:52:00Z")).illuminated, 0.0, 0.03, "new moon");
});

test("LST minus GMST is exactly the observer's longitude", () => {
  // Not just one instant: the identity must hold for arbitrary dates.
  for (const iso of ["2026-07-27T00:00:00Z", "2026-01-01T18:30:00Z", "2030-03-20T09:15:00Z"]) {
    const date = new Date(iso);
    const gap =
      (((sky.localSiderealTime(date, 114.17) - sky.greenwichMeanSiderealTime(date)) % 360) + 360) %
      360;
    within(gap, 114.17, 1e-6, `LST-GMST at ${iso}`);
  }
});

test("star visibility is a sane brightness curve", () => {
  // Full night at deep negative sun altitudes, dimmer through twilight,
  // dimmest in daylight — and always within [0, 1].
  const night = sky.starVisibility(-30);
  const twilight = sky.starVisibility(-6);
  const day = sky.starVisibility(20);
  for (const v of [night, twilight, day]) {
    assert.ok(v >= 0 && v <= 1, `visibility out of range: ${v}`);
  }
  assert.ok(night > twilight, "night should out-shine twilight");
  assert.ok(twilight > day, "twilight should out-shine day");
});
