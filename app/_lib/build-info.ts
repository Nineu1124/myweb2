const raw = process.env.NEXT_PUBLIC_BUILD_DATE ?? "2026-07-26";

/** Build date as `YYYY.MM.DD`, used by SYNC readouts across the site. */
export const BUILD_DATE_DOT = raw.replaceAll("-", ".");
