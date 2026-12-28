const prisma = require("../config/prisma");

const ORS_URL = "https://api.openrouteservice.org/v2/directions";
const PROFILES = { driving: "driving-car", walking: "foot-walking" };
const MAX_DISTANCE_KM = 300;

function parseLatLng(value) {
  if (!value) return null;
  const [lat, lng] = String(value).split(",").map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function straightLineKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * GET /api/directions?propertyId=...&from=lat,lng&mode=driving|walking
 * The destination always comes from our database, never from the browser.
 */
async function getDirections(req, res) {
  const { propertyId, from, mode = "driving" } = req.query;

  const profile = PROFILES[mode];
  if (!profile) return res.status(400).json({ message: "mode must be 'driving' or 'walking'" });

  const start = parseLatLng(from);
  if (!propertyId || !start) {
    return res.status(400).json({ message: "propertyId and from=lat,lng are required" });
  }

  if (!process.env.ORS_API_KEY) {
    return res.status(500).json({ message: "Directions are not set up on the server yet (missing ORS_API_KEY)" });
  }

  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { status: true, latitude: true, longitude: true },
  });
  if (!property) return res.status(404).json({ message: "Listing not found" });
  if (property.status !== "verified") {
    return res.status(403).json({ message: "Directions are only available for verified homes" });
  }
  if (property.latitude == null || property.longitude == null) {
    return res.status(400).json({ message: "This home doesn't have a map pin yet" });
  }

  const end = { lat: property.latitude, lng: property.longitude };

  const km = straightLineKm(start, end);
  if (km > MAX_DISTANCE_KM) {
    return res.status(400).json({
      message: `You're about ${Math.round(km).toLocaleString()} km away. Directions work within ${MAX_DISTANCE_KM} km of the home.`,
    });
  }

   let orsRes;
  let data;
  try {
    orsRes = await fetch(`${ORS_URL}/${profile}/geojson`, {
      method: "POST",
      headers: {
        Authorization: process.env.ORS_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/geo+json",
      },
      body: JSON.stringify({
        coordinates: [[start.lng, start.lat], [end.lng, end.lat]],
        instructions: true,
        // Ask for up to 3 choices, but only on the first look, not while
        // re-routing mid-drive, where we just want the quickest answer.
        ...(req.query.alternatives === "true" && mode === "driving"
          ? {
              alternative_routes: { target_count: 3, share_factor: 0.6, weight_factor: 1.6 },
            }
          : {}),
      }),
      signal: AbortSignal.timeout(12000),
    });
    data = await orsRes.json().catch(() => null);
  } catch (err) {
    console.error("Routing service unreachable:", err.message);
    return res.status(502).json({ message: "The routing service didn't answer. Please try again." });
  }

  if (!orsRes.ok || !data?.features?.length) {
    console.error("Routing error:", orsRes.status, data?.error);
    const message =
      orsRes.status === 429
        ? "Too many direction requests right now. Try again in a minute."
        : "Couldn't find a road route to this home.";
    return res.status(502).json({ message });
  }

  function shapeRoute(feature) {
    const summary = feature.properties.summary || {};
    return {
      distanceMeters: summary.distance ?? 0,
      durationSeconds: summary.duration ?? 0,
      path: feature.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      steps: (feature.properties.segments || [])
        .flatMap((segment) => segment.steps || [])
        .map((step) => ({
          instruction: step.instruction,
          name: step.name && step.name !== "-" ? step.name : null,
          distanceMeters: step.distance,
          durationSeconds: step.duration,
          type: step.type,
          wayPoints: step.way_points,
        })),
    };
  }

  // Quickest first, which is the one we pick by default.
  const routes = data.features.map(shapeRoute).sort((a, b) => a.durationSeconds - b.durationSeconds);
  const shortest = [...routes].sort((a, b) => a.distanceMeters - b.distanceMeters)[0];

  res.json({
    mode,
    ...routes[0], // the chosen route, same shape as before
    routes: routes.map((r, i) => ({
      index: i,
      distanceMeters: r.distanceMeters,
      durationSeconds: r.durationSeconds,
      path: r.path,
      steps: r.steps,
      label: i === 0 ? "Fastest" : r === shortest ? "Shortest" : `Option ${i + 1}`,
    })),
  });
}

module.exports = { getDirections };