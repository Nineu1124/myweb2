/**
 * Real sky mathematics for the cockpit HUD and the star field.
 *
 * Everything here is pure, dependency-free and deterministic: give it a Date
 * and a place on Earth, it returns where the sun actually is and how much of
 * the moon is actually lit. No network, no geolocation prompt, no server.
 *
 * Sources: Jean Meeus, "Astronomical Algorithms" 2nd ed.
 *   ch. 7  Julian day          ch. 12 sidereal time     ch. 13 coordinates
 *   ch. 22 obliquity           ch. 25 solar coordinates (low accuracy)
 *   ch. 47 lunar position      ch. 48 illuminated fraction
 *
 * Accuracy is stated per function. Nothing here is corrected for atmospheric
 * refraction, and nothing is topocentric — altitudes are geometric and
 * geocentric, which is exactly what the standard twilight definitions use.
 */

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

/** Days from the Unix epoch (JD 2440587.5) to J2000.0 (JD 2451545.0). */
const UNIX_TO_J2000_DAYS = 10957.5;
const AU_KM = 149597870.7;

const norm360 = (deg: number) => ((deg % 360) + 360) % 360;
const sinD = (deg: number) => Math.sin(deg * DEG);
const cosD = (deg: number) => Math.cos(deg * DEG);
const clamp = (value: number, min: number, max: number) =>
  value < min ? min : value > max ? max : value;

/* -------------------------------------------------------------------------- */
/* Time                                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Julian Day for an instant, from the UTC value the Date carries.
 *
 * Exact to the floating-point limit — JD is a pure linear remap of the Unix
 * epoch, not an approximation. Resolution at present-day JD values is about
 * 10 microseconds, far finer than anything downstream needs.
 */
export function julianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/** Julian centuries (36525 days) elapsed since J2000.0. Exact. */
export function centuriesSinceJ2000(jd: number): number {
  return (jd - 2451545) / 36525;
}

/**
 * Days since J2000.0, computed without ever forming the ~2.46e6 JD value.
 * Subtracting two large JDs loses ~5 decimal digits to cancellation; this
 * keeps full precision, which matters because GMST multiplies it by 361.
 */
function daysSinceJ2000(date: Date): number {
  return date.getTime() / 86400000 - UNIX_TO_J2000_DAYS;
}

/**
 * TT - UT1 in seconds. Espenak & Meeus polynomial for 2005-2050.
 *
 * APPROXIMATE, and deliberately so: it is an extrapolation of a quantity that
 * depends on unpredictable changes in Earth's rotation. It reads ~75 s for
 * 2026 where the observed value is nearer 69 s. That 6 s error moves the moon
 * by 0.001 deg and the sun by 0.00007 deg — both far below the error floor of
 * the series below, so the crudeness is harmless. Outside 2005-2050 the
 * polynomial degrades but stays within a few tens of seconds for decades.
 */
function deltaTSeconds(date: Date): number {
  const t = date.getUTCFullYear() + (date.getUTCMonth() + 0.5) / 12 - 2000;
  return 62.92 + 0.32217 * t + 0.005589 * t * t;
}

/** Julian centuries of Terrestrial Time — the argument the position series want. */
function centuriesTT(date: Date): number {
  return (daysSinceJ2000(date) + deltaTSeconds(date) / 86400) / 36525;
}

/* -------------------------------------------------------------------------- */
/* Sidereal time                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Greenwich Mean Sidereal Time in degrees, 0..360. (Meeus 12.4)
 *
 * Accuracy: the polynomial itself is good to ~0.0001 deg over 1900-2100. The
 * real error is that it wants UT1 and we hand it UTC; |UT1 - UTC| < 0.9 s by
 * definition, so the result is within 0.004 deg (0.9 s x 15.041"/s) of true
 * GMST. "Mean" means nutation is excluded — apparent sidereal time differs by
 * the equation of the equinoxes, at most 0.0048 deg.
 */
export function greenwichMeanSiderealTime(date: Date): number {
  const d = daysSinceJ2000(date);
  const t = d / 36525;
  return norm360(
    280.46061837 + 360.98564736629 * d + t * t * (0.000387933 - t / 38710000),
  );
}

/**
 * Local Mean Sidereal Time in degrees, 0..360. East longitude is positive.
 * Same accuracy as GMST; longitude enters exactly.
 */
export function localSiderealTime(date: Date, longitudeDeg: number): number {
  return norm360(greenwichMeanSiderealTime(date) + longitudeDeg);
}

/* -------------------------------------------------------------------------- */
/* Sun                                                                         */
/* -------------------------------------------------------------------------- */

export type SunPosition = {
  /** Geometric altitude above the horizon, degrees. Negative below. */
  altitude: number;
  /** Azimuth in degrees, 0 = north, increasing eastward (90 = east). */
  azimuth: number;
  /** Apparent declination, degrees. */
  declination: number;
  /** Apparent right ascension, degrees 0..360. */
  rightAscension: number;
  /** Local hour angle, degrees 0..360. */
  hourAngle: number;
  /** Earth-sun distance in AU. */
  distanceAu: number;
  /** Apparent geocentric ecliptic longitude, degrees 0..360. */
  apparentLongitude: number;
};

/** Internal: apparent ecliptic longitude, distance, and true obliquity. */
function solarLongitude(tt: number) {
  const l0 = 280.46646 + tt * (36000.76983 + tt * 0.0003032);
  const m = 357.52911 + tt * (35999.05029 - tt * 0.0001537);
  const e = 0.016708634 - tt * (0.000042037 + tt * 0.0000001267);
  const c =
    (1.914602 - tt * (0.004817 + tt * 0.000014)) * sinD(m) +
    (0.019993 - tt * 0.000101) * sinD(2 * m) +
    0.000289 * sinD(3 * m);
  const omega = 125.04 - 1934.136 * tt;
  // Meeus 22.2, with the low-accuracy nutation-in-longitude stand-in and the
  // -0.00569 deg constant of aberration folded into the apparent longitude.
  const eps0 =
    23.439291111 - tt * (0.0130041667 + tt * (1.6389e-7 - tt * 5.036e-7));
  return {
    lambda: norm360(l0 + c - 0.00569 - 0.00478 * sinD(omega)),
    epsilon: eps0 + 0.00256 * cosD(omega),
    // Meeus 25.5 — the radius vector, needed only for the moon's phase angle.
    distanceAu: (1.000001018 * (1 - e * e)) / (1 + e * cosD(m + c)),
  };
}

/**
 * Where the sun is, for an observer at latDeg / lonDeg (east positive).
 *
 * Accuracy: Meeus's low-accuracy solar series is good to ~0.01 deg in
 * longitude over 1900-2100, so declination and right ascension are good to
 * ~0.01 deg and altitude/azimuth inherit that, plus the ~0.004 deg of UT1
 * slack from GMST. Call it 0.02 deg worst case.
 *
 * NOT applied: atmospheric refraction (which lifts a body near the horizon by
 * ~0.57 deg), the sun's semidiameter (~0.27 deg), and diurnal parallax
 * (~0.0024 deg). This is the geometric altitude of the sun's *centre* — the
 * quantity the civil/nautical/astronomical twilight definitions are written
 * against, so it is the right input for the day/twilight/night split. It is
 * NOT the right input for a sunrise clock without adding -0.833 deg.
 */
export function sunPosition(date: Date, latDeg: number, lonDeg: number): SunPosition {
  const { lambda, epsilon, distanceAu } = solarLongitude(centuriesTT(date));
  const ra = norm360(Math.atan2(cosD(epsilon) * sinD(lambda), cosD(lambda)) * RAD);
  const dec = Math.asin(clamp(sinD(epsilon) * sinD(lambda), -1, 1)) * RAD;
  const h = norm360(localSiderealTime(date, lonDeg) - ra);
  const altitude =
    Math.asin(
      clamp(sinD(latDeg) * sinD(dec) + cosD(latDeg) * cosD(dec) * cosD(h), -1, 1),
    ) * RAD;
  // Meeus 13.5 gives azimuth from the south, westward; +180 puts it on the
  // navigational convention (0 = north, 90 = east).
  const azimuth = norm360(
    Math.atan2(sinD(h), cosD(h) * sinD(latDeg) - Math.tan(dec * DEG) * cosD(latDeg)) *
      RAD +
      180,
  );
  return {
    altitude,
    azimuth,
    declination: dec,
    rightAscension: ra,
    hourAngle: h,
    distanceAu,
    apparentLongitude: lambda,
  };
}

/* -------------------------------------------------------------------------- */
/* Moon                                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Meeus table 47.A, truncated to the 35 largest terms.
 * Layout per term: D, M, M', F, sum-l (1e-6 deg), sum-r (1e-3 km).
 * Terms containing M are scaled by E^|M| for the slow drift of Earth's
 * eccentricity.
 */
const MOON_LON_R = [
  0, 0, 1, 0, 6288774, -20905355,
  2, 0, -1, 0, 1274027, -3699111,
  2, 0, 0, 0, 658314, -2955968,
  0, 0, 2, 0, 213618, -569925,
  0, 1, 0, 0, -185116, 48888,
  0, 0, 0, 2, -114332, -3149,
  2, 0, -2, 0, 58793, 246158,
  2, -1, -1, 0, 57066, -152138,
  2, 0, 1, 0, 53322, -170733,
  2, -1, 0, 0, 45758, -204586,
  0, 1, -1, 0, -40923, -129620,
  1, 0, 0, 0, -34720, 108743,
  0, 1, 1, 0, -30383, 104755,
  2, 0, 0, -2, 15327, 10321,
  0, 0, 1, 2, -12528, 0,
  0, 0, 1, -2, 10980, 79661,
  4, 0, -1, 0, 10675, -34782,
  0, 0, 3, 0, 10034, -23210,
  4, 0, -2, 0, 8548, -21636,
  2, 1, -1, 0, -7888, 24208,
  2, 1, 0, 0, -6766, 30824,
  1, 0, -1, 0, -5163, -8379,
  1, 1, 0, 0, 4987, -16675,
  2, -1, 1, 0, 4036, -12831,
  2, 0, 2, 0, 3994, -10445,
  4, 0, 0, 0, 3861, -11650,
  2, 0, -3, 0, 3665, 14403,
  0, 1, -2, 0, -2689, -7003,
  2, 0, -1, 2, -2602, 0,
  2, -1, -2, 0, 2390, 10056,
  1, 0, 1, 0, -2348, 6322,
  2, -2, 0, 0, 2236, -9884,
  0, 1, 2, 0, -2120, 5751,
  0, 2, 0, 0, -2069, 0,
  2, -2, -1, 0, 2048, -4950,
] as const;

/**
 * Meeus table 47.B, truncated to the 15 largest terms.
 * Layout per term: D, M, M', F, sum-b (1e-6 deg).
 */
const MOON_LAT = [
  0, 0, 0, 1, 5128122,
  0, 0, 1, 1, 280602,
  0, 0, 1, -1, 277693,
  2, 0, 0, -1, 173237,
  2, 0, -1, 1, 55413,
  2, 0, -1, -1, 46271,
  2, 0, 0, 1, 32573,
  0, 0, 2, 1, 17198,
  2, 0, 1, -1, 9266,
  0, 0, 2, -1, 8822,
  2, -1, 0, -1, 8216,
  2, 0, -2, -1, 4324,
  2, 0, 1, 1, 4200,
  2, 1, 0, -1, -3359,
  2, -1, -1, 1, 2463,
] as const;

/**
 * Geocentric apparent ecliptic longitude / latitude (deg) and distance (km).
 *
 * Accuracy: the full ch. 47 series is good to ~10" in longitude. Truncating
 * to 35 + 15 terms drops nothing larger than 0.0021 deg individually; the
 * omitted tail sums to under ~0.03 deg in longitude and ~0.05 deg in latitude
 * in the worst case. Distance lands within a few hundred km of the full
 * series, against a 385000 km mean — and distance only feeds a 0.15 deg
 * correction, so its error is invisible.
 */
function moonPosition(tt: number) {
  const lp =
    218.3164477 +
    tt * (481267.88123421 - tt * (0.0015786 - tt * (1 / 538841 - tt / 65194000)));
  const d =
    297.8501921 +
    tt * (445267.1114034 - tt * (0.0018819 - tt * (1 / 545868 - tt / 113065000)));
  const m = 357.5291092 + tt * (35999.0502909 - tt * (0.0001536 - tt / 24490000));
  const mp =
    134.9633964 +
    tt * (477198.8675055 + tt * (0.0087414 + tt * (1 / 69699 - tt / 14712000)));
  const f =
    93.272095 +
    tt * (483202.0175233 - tt * (0.0036539 + tt * (1 / 3526000 - tt / 863310000)));
  const e = 1 - tt * (0.002516 + tt * 0.0000074);
  const e2 = e * e;

  let sumL = 0;
  let sumR = 0;
  for (let i = 0; i < MOON_LON_R.length; i += 6) {
    const mArg = MOON_LON_R[i + 1];
    const arg =
      MOON_LON_R[i] * d + mArg * m + MOON_LON_R[i + 2] * mp + MOON_LON_R[i + 3] * f;
    const scale = mArg === 0 ? 1 : mArg === 1 || mArg === -1 ? e : e2;
    sumL += MOON_LON_R[i + 4] * scale * sinD(arg);
    sumR += MOON_LON_R[i + 5] * scale * cosD(arg);
  }
  let sumB = 0;
  for (let i = 0; i < MOON_LAT.length; i += 5) {
    const mArg = MOON_LAT[i + 1];
    const arg =
      MOON_LAT[i] * d + mArg * m + MOON_LAT[i + 2] * mp + MOON_LAT[i + 3] * f;
    const scale = mArg === 0 ? 1 : mArg === 1 || mArg === -1 ? e : e2;
    sumB += MOON_LAT[i + 4] * scale * sinD(arg);
  }

  // Meeus's additive terms: Venus (A1), Jupiter (A2) and flattening of Earth.
  const a1 = 119.75 + 131.849 * tt;
  const a2 = 53.09 + 479264.29 * tt;
  const a3 = 313.45 + 481266.484 * tt;
  sumL += 3958 * sinD(a1) + 1962 * sinD(lp - f) + 318 * sinD(a2);
  sumB +=
    -2235 * sinD(lp) +
    382 * sinD(a3) +
    175 * (sinD(a1 - f) + sinD(a1 + f)) +
    127 * sinD(lp - mp) -
    115 * sinD(lp + mp);

  return {
    longitude: norm360(lp + sumL / 1e6),
    latitude: sumB / 1e6,
    distanceKm: 385000.56 + sumR / 1000,
  };
}

export type MoonPhase = {
  /** Illuminated fraction of the disk, 0..1. */
  illuminated: number;
  /**
   * Phase angle i (Sun-Moon-Earth) in degrees, 0..180.
   * 0 = full, 90 = quarter, 180 = new. This is Meeus ch. 48's "i", NOT the
   * 0..360 position in the lunation — that is `elongation`.
   */
  phaseAngle: number;
  /** True between new and full, i.e. while `elongation` is under 180. */
  waxing: boolean;
  /** 新月 娥眉月 上弦月 盈凸月 满月 亏凸月 下弦月 残月 */
  name: string;
  /** Moon's apparent ecliptic longitude minus the sun's, 0..360. */
  elongation: number;
  /** Geocentric distance to the moon, km. */
  distanceKm: number;
};

/** Eighth-of-a-lunation names, indexed by floor((elongation + 22.5) / 45) % 8. */
const MOON_NAMES = [
  "新月",
  "娥眉月",
  "上弦月",
  "盈凸月",
  "满月",
  "亏凸月",
  "下弦月",
  "残月",
] as const;

/**
 * How much of the moon is lit, and what to call it.
 *
 * Accuracy: illuminated fraction is good to about +/-0.002 (0.2 percentage
 * points). The phase angle is good to ~0.1 deg, and near full or new the
 * fraction is stationary in the phase angle (dk/di -> 0), so those extremes
 * are the most accurate points, not the least.
 *
 * The phase *name* uses the classic eight-fold split of the synodic cycle by
 * elongation, with each name centred on its exact instant: 新月 covers
 * elongation 337.5-22.5, 上弦月 covers 67.5-112.5, and so on. Names therefore
 * switch on geometry, not on a rounded percentage.
 *
 * APPROXIMATE by construction: this is geocentric. A topocentric observer sees
 * the fraction differ by up to ~0.005 near quarter. Libration in longitude is
 * also ignored, which it should be — it moves which craters you see, not how
 * much of the disk is sunlit.
 */
export function moonPhase(date: Date): MoonPhase {
  const tt = centuriesTT(date);
  const sun = solarLongitude(tt);
  const moon = moonPosition(tt);

  const elongation = norm360(moon.longitude - sun.lambda);
  // Meeus 48.2: geocentric elongation of the moon from the sun. The sun's
  // ecliptic latitude is under 0.0002 deg, so it is dropped.
  const psi =
    Math.acos(clamp(cosD(moon.latitude) * cosD(elongation), -1, 1)) * RAD;
  // Meeus 48.3: the phase angle, correcting elongation for the fact that the
  // sun is 389 moon-distances away rather than infinitely far.
  const rKm = sun.distanceAu * AU_KM;
  const phaseAngle = norm360(
    Math.atan2(rKm * sinD(psi), moon.distanceKm - rKm * cosD(psi)) * RAD,
  );
  const i = phaseAngle > 180 ? 360 - phaseAngle : phaseAngle;

  return {
    illuminated: (1 + cosD(i)) / 2,
    phaseAngle: i,
    waxing: elongation < 180,
    name: MOON_NAMES[Math.floor((elongation + 22.5) / 45) % 8],
    elongation,
    distanceKm: moon.distanceKm,
  };
}

/* -------------------------------------------------------------------------- */
/* Observer                                                                    */
/* -------------------------------------------------------------------------- */

export type Observer = {
  lat: number;
  lon: number;
  label: string;
  /**
   * True when the position was inferred from a UTC offset rather than read
   * from the table — good to roughly +/-8 deg of longitude, and the latitude
   * is a continental guess. Surface it if you ever print coordinates.
   */
  approximate?: boolean;
};

/** The site's home port, and the fallback when nothing else resolves. */
export const HOME_PORT: Observer = { lat: 22.32, lon: 114.17, label: "香港" };

/** lat, lon, label. Coordinates are the zone's reference city centre. */
const ZONES: Record<string, [number, number, string]> = {
  "Asia/Hong_Kong": [22.32, 114.17, "香港"],
  "Asia/Shanghai": [31.23, 121.47, "上海"],
  "Asia/Taipei": [25.03, 121.57, "台北"],
  "Asia/Macau": [22.2, 113.55, "澳门"],
  "Asia/Tokyo": [35.68, 139.77, "东京"],
  "Asia/Seoul": [37.57, 126.98, "首尔"],
  "Asia/Singapore": [1.35, 103.82, "新加坡"],
  "Asia/Bangkok": [13.76, 100.5, "曼谷"],
  "Asia/Jakarta": [-6.21, 106.85, "雅加达"],
  "Asia/Manila": [14.6, 120.98, "马尼拉"],
  "Asia/Kuala_Lumpur": [3.14, 101.69, "吉隆坡"],
  "Asia/Ho_Chi_Minh": [10.82, 106.63, "胡志明市"],
  "Asia/Kolkata": [22.57, 88.36, "加尔各答"],
  "Asia/Dubai": [25.2, 55.27, "迪拜"],
  "Asia/Jerusalem": [31.78, 35.22, "耶路撒冷"],
  "Europe/London": [51.51, -0.13, "伦敦"],
  "Europe/Dublin": [53.35, -6.26, "都柏林"],
  "Europe/Paris": [48.86, 2.35, "巴黎"],
  "Europe/Berlin": [52.52, 13.41, "柏林"],
  "Europe/Amsterdam": [52.37, 4.9, "阿姆斯特丹"],
  "Europe/Madrid": [40.42, -3.7, "马德里"],
  "Europe/Rome": [41.9, 12.5, "罗马"],
  "Europe/Zurich": [47.38, 8.54, "苏黎世"],
  "Europe/Stockholm": [59.33, 18.07, "斯德哥尔摩"],
  "Europe/Warsaw": [52.23, 21.01, "华沙"],
  "Europe/Moscow": [55.76, 37.62, "莫斯科"],
  "Europe/Istanbul": [41.01, 28.98, "伊斯坦布尔"],
  "Europe/Athens": [37.98, 23.73, "雅典"],
  "Europe/Kyiv": [50.45, 30.52, "基辅"],
  "Asia/Riyadh": [24.71, 46.68, "利雅得"],
  "America/New_York": [40.71, -74.01, "纽约"],
  "America/Phoenix": [33.45, -112.07, "凤凰城"],
  "America/Toronto": [43.65, -79.38, "多伦多"],
  "America/Chicago": [41.88, -87.63, "芝加哥"],
  "America/Denver": [39.74, -104.99, "丹佛"],
  "America/Los_Angeles": [34.05, -118.24, "洛杉矶"],
  "America/Vancouver": [49.28, -123.12, "温哥华"],
  "America/Mexico_City": [19.43, -99.13, "墨西哥城"],
  "America/Sao_Paulo": [-23.55, -46.63, "圣保罗"],
  "America/Argentina/Buenos_Aires": [-34.6, -58.38, "布宜诺斯艾利斯"],
  "Australia/Sydney": [-33.87, 151.21, "悉尼"],
  "Australia/Melbourne": [-37.81, 144.96, "墨尔本"],
  "Australia/Perth": [-31.95, 115.86, "珀斯"],
  "Australia/Brisbane": [-27.47, 153.03, "布里斯班"],
  "Pacific/Auckland": [-36.85, 174.76, "奥克兰"],
  "Pacific/Honolulu": [21.31, -157.86, "檀香山"],
  "Africa/Cairo": [30.04, 31.24, "开罗"],
  "Africa/Lagos": [6.52, 3.38, "拉各斯"],
  "Africa/Nairobi": [-1.29, 36.82, "内罗毕"],
  "Africa/Johannesburg": [-26.2, 28.05, "约翰内斯堡"],
  UTC: [51.48, 0, "格林尼治"],
};

/** Continental latitude guesses for zones outside the table. */
const REGION_LAT: Record<string, number> = {
  Asia: 32,
  Europe: 50,
  America: 38,
  Africa: 4,
  Australia: -30,
  Pacific: -8,
  Atlantic: 35,
  Indian: -12,
  Antarctica: -70,
};

/** UTC offset of an IANA zone at a given instant, in hours. Null if unreadable. */
function offsetAt(timeZone: string, at: Date): number | null {
  try {
    const name = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
    })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value;
    if (!name) return null;
    const match = /GMT([+-])(\d{1,2}):?(\d{2})?/.exec(name);
    if (!match) return name.includes("GMT") ? 0 : null;
    return (
      (match[1] === "-" ? -1 : 1) * (Number(match[2]) + Number(match[3] ?? 0) / 60)
    );
  } catch {
    return null;
  }
}

/**
 * The zone's STANDARD UTC offset in hours, with daylight saving backed out.
 *
 * Probing "now" alone is wrong by a full hour — 15 deg of longitude — for any
 * zone currently on DST. Since DST only ever *adds* to the offset, in both
 * hemispheres, the standard offset is the smaller of a January and a July
 * probe. Europe/Prague reads +2 in July and +1 in January, so this recovers
 * 15 deg E (true 14.4) instead of 30 deg E.
 */
function standardOffsetHours(timeZone: string, year: number): number | null {
  const winter = offsetAt(timeZone, new Date(Date.UTC(year, 0, 15)));
  const summer = offsetAt(timeZone, new Date(Date.UTC(year, 6, 15)));
  if (winter === null) return summer;
  if (summer === null) return winter;
  return Math.min(winter, summer);
}

/**
 * An approximate observer, derived from the browser's IANA time zone.
 *
 * Never prompts for geolocation and never touches the network. Three tiers:
 *
 *  1. Zone is in the table above — coordinates of that zone's reference city.
 *     Error is however far the visitor is from that city, typically well under
 *     a degree for a city dweller, and bounded by the zone's own extent.
 *  2. Zone is not in the table — longitude is inferred from the zone's
 *     STANDARD UTC offset (lon ~ 15 x offsetHours, daylight saving removed)
 *     and latitude from the region prefix. Longitude is then good to roughly
 *     +/-8 deg, being the half-width of an ideal one-hour zone; it is worse
 *     for the handful of zones deliberately kept off their natural meridian
 *     (all of China on Beijing time, Spain on CET). Latitude is only a
 *     continental guess and can be tens of degrees out. Flagged `approximate`.
 *  3. No Intl, no zone — the home port, Hong Kong.
 *
 * A 15 deg longitude error is one hour of sidereal angle. For a decorative
 * star field that is invisible; do not build an ephemeris on tier 2.
 */
export function observerFromTimeZone(now: Date = new Date()): Observer {
  let zone = "";
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    return HOME_PORT;
  }
  if (!zone) return HOME_PORT;

  const hit = ZONES[zone];
  if (hit) return { lat: hit[0], lon: hit[1], label: hit[2] };

  const offset = standardOffsetHours(zone, now.getUTCFullYear());
  if (offset === null) return HOME_PORT;
  const region = zone.slice(0, zone.indexOf("/"));
  const city = zone.slice(zone.lastIndexOf("/") + 1).replace(/_/g, " ");
  return {
    lat: REGION_LAT[region] ?? 0,
    lon: clamp(offset * 15, -180, 180),
    label: city || zone,
    approximate: true,
  };
}

/* -------------------------------------------------------------------------- */
/* The one call the UI makes                                                   */
/* -------------------------------------------------------------------------- */

export type SkyPhase = "day" | "twilight" | "night";

export type SkyState = {
  /** Local mean sidereal time in degrees, 0..360 — which way the sky is turned. */
  siderealAngle: number;
  /** Geometric altitude of the sun's centre, degrees. */
  sunAltitude: number;
  /** Azimuth of the sun, degrees from north. */
  sunAzimuth: number;
  phase: SkyPhase;
  /** 白昼 / 晨昏 / 夜航 */
  phaseLabel: string;
  /** 0..1 */
  moonIlluminated: number;
  moonName: string;
  moonWaxing: boolean;
  observer: Observer;
};

const PHASE_LABEL: Record<SkyPhase, string> = {
  day: "白昼",
  twilight: "晨昏",
  night: "夜航",
};

/**
 * Everything the cockpit needs, in one pass.
 *
 * The day/twilight/night split uses the sun's geometric altitude: above 0 deg
 * is 白昼, 0 down to -18 deg is 晨昏 (civil through astronomical twilight),
 * below -18 deg is 夜航. -18 deg is the standard end of astronomical twilight.
 * Because refraction is not applied, the 0 deg boundary is geometric sunset,
 * which runs about two minutes ahead of the sunset you would actually see.
 */
export function skyState(date: Date, observer: Observer): SkyState {
  const sun = sunPosition(date, observer.lat, observer.lon);
  const moon = moonPhase(date);
  const phase: SkyPhase =
    sun.altitude > 0 ? "day" : sun.altitude > -18 ? "twilight" : "night";
  return {
    siderealAngle: localSiderealTime(date, observer.lon),
    sunAltitude: sun.altitude,
    sunAzimuth: sun.azimuth,
    phase,
    phaseLabel: PHASE_LABEL[phase],
    moonIlluminated: moon.illuminated,
    moonName: moon.name,
    moonWaxing: moon.waxing,
    observer,
  };
}

/**
 * How bright the star field should be: 0.06 in daylight, 1 at full night.
 *
 * The ramp spans exactly the twilight band, so the HUD's 白昼/晨昏/夜航 label
 * and the visible sky change together instead of drifting apart. The 0.85
 * exponent front-loads the ramp, which is what really happens — the brightest
 * stars are already out by civil twilight, long before the sky finishes
 * darkening. Never returns 0: a blank canvas reads as a broken canvas.
 */
export function starVisibility(sunAltitude: number): number {
  return 0.06 + 0.94 * clamp(-sunAltitude / 18, 0, 1) ** 0.85;
}
