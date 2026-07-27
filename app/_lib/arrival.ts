/**
 * What the visitor is flying toward. Each route's arrival art is the very
 * image its own page renders as the hero, so the approach resolves into the
 * picture the destination is already showing — the transition ends on the
 * frame the page begins with.
 */
export type Arrival = {
  art: string;
  position: string;
};

export const ARRIVALS: Record<string, Arrival> = {
  "/about/": { art: "/nineu-archive-operator.webp", position: "38% center" },
  "/projects/": { art: "/archive-fog-v2.webp", position: "43% center" },
  "/notes/": { art: "/archive-soup-v2.webp", position: "42% center" },
  "/contact/": { art: "/archive-chess-v2.webp", position: "38% center" },
  // W-00 has no field capture — the porthole resolves into the brand mark
  // itself: the ninth pixel that left the grid IS the unnamed world's canon,
  // and the destination page renders the same mark as its visual.
  "/archive/w00/": { art: "/logo-mark.svg", position: "50% 50%" },
};

const ARCHIVE_ARRIVALS: Record<string, Arrival> = {
  soup: { art: "/archive-soup-v2.webp", position: "35% 50%" },
  horizon: { art: "/archive-horizon-v2.webp", position: "29% 50%" },
  fog: { art: "/archive-fog-v2.webp", position: "33% 50%" },
  chess: { art: "/archive-chess-v2.webp", position: "31% 50%" },
};

/** Resolves the arrival art for any in-site href, archive worlds included. */
export function arrivalFor(href: string): Arrival | undefined {
  const direct = ARRIVALS[href];
  if (direct) return direct;
  const world = href.match(/[?&]world=([a-z]+)/)?.[1];
  return world ? ARCHIVE_ARRIVALS[world] : undefined;
}

/**
 * Mip ladder for the approach. Each step is a real downscale of the arrival
 * art, so the destination pops in as three discrete texture levels instead of
 * fading — the "idea resolving into reality" beat, and far cheaper than a blur.
 */
export const MIP_WIDTHS = [24, 96, 384] as const;
