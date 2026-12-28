const EARTH_RADIUS_M = 6371000;
const DEG = Math.PI / 180;

/** Straight-line metres between two [lat, lng] points. Good for short hops. */
export function metersBetween(a, b) {
  const dLat = (b[0] - a[0]) * DEG;
  const dLng = (b[1] - a[1]) * DEG;
  const midLat = ((a[0] + b[0]) / 2) * DEG;
  const x = dLng * Math.cos(midLat);
  return Math.sqrt(dLat * dLat + x * x) * EARTH_RADIUS_M;
}

function toXY(point, lat0) {
  return [point[1] * DEG * Math.cos(lat0 * DEG) * EARTH_RADIUS_M, point[0] * DEG * EARTH_RADIUS_M];
}

/**
 * The closest spot on the route to where you are.
 * Returns the line segment index, how far off the route you are, and the
 * exact point on the line.
 */
export function nearestOnPath(path, point) {
  if (!path || path.length < 2) return null;

  const lat0 = point[0];
  const p = toXY(point, lat0);
  let best = { index: 0, distanceMeters: Infinity, snapped: path[0] };

  for (let i = 0; i < path.length - 1; i++) {
    const a = toXY(path[i], lat0);
    const b = toXY(path[i + 1], lat0);
    const abx = b[0] - a[0];
    const aby = b[1] - a[1];
    const lenSq = abx * abx + aby * aby;

    let t = lenSq === 0 ? 0 : ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby) / lenSq;
    t = Math.max(0, Math.min(1, t));

    const cx = a[0] + t * abx;
    const cy = a[1] + t * aby;
    const d = Math.hypot(p[0] - cx, p[1] - cy);

    if (d < best.distanceMeters) {
      best = {
        index: i,
        distanceMeters: d,
        snapped: [
          path[i][0] + t * (path[i + 1][0] - path[i][0]),
          path[i][1] + t * (path[i + 1][1] - path[i][1]),
        ],
      };
    }
  }
  return best;
}

/** Distance from the start of the route to each point on it. */
export function cumulativeDistances(path) {
  const cum = [0];
  for (let i = 1; i < path.length; i++) {
    cum[i] = cum[i - 1] + metersBetween(path[i - 1], path[i]);
  }
  return cum;
}

/** Round distances the way a person would say them out loud. */
export function spokenDistance(meters) {
  if (meters >= 1000) {
    const km = meters / 1000;
    return `${km < 10 ? km.toFixed(1) : Math.round(km)} kilometres`;
  }
  if (meters >= 100) return `${Math.round(meters / 50) * 50} metres`;
  return `${Math.max(10, Math.round(meters / 10) * 10)} metres`;
}

/**
 * The compass direction from one point to another, 0 = north.
 * Used to point the arrow along the road when the phone gives no heading.
 */
export function bearingBetween(a, b) {
  const lat1 = a[0] * DEG;
  const lat2 = b[0] * DEG;
  const dLng = (b[1] - a[1]) * DEG;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (Math.atan2(y, x) / DEG + 360) % 360;
}

/**
 * Which way the road goes from where you are, looking a little ahead so
 * the arrow doesn't twitch on every tiny bend.
 */
export function headingAlongPath(path, index, lookAheadMeters = 25) {
  if (!path || index >= path.length - 1) return null;
  const from = path[index];
  let travelled = 0;
  for (let i = index + 1; i < path.length; i++) {
    travelled += metersBetween(path[i - 1], path[i]);
    if (travelled >= lookAheadMeters) return bearingBetween(from, path[i]);
  }
  return bearingBetween(from, path[path.length - 1]);
}