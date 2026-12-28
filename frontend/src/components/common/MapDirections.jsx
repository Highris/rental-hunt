import "./MapDirections.css";

/**
 * Small map preview + a real, working "Get Directions" button, meant to sit
 * at the bottom of every property listing (search cards, detail page,
 * dashboard rows) per spec.
 *
 * The button needs no API key: it opens Google Maps' directions deep-link
 * (`https://www.google.com/maps/dir/?api=1&destination=lat,lng`), which
 * works in any browser and hands off to the Google Maps app on mobile.
 * The thumbnail itself is a lightweight placeholder — swap for a real
 * static-map image (Google Static Maps / Mapbox Static Images API) once
 * you have an API key, keyed off the same lat/lng.
 *
 * Props:
 * - latitude, longitude: required to build the directions link.
 * - address: shown as a caption and used as a fallback destination query
 *   if coordinates aren't available yet.
 * - compact: smaller footprint for use inside cards vs. a full detail page.
 */
export default function MapDirections({ latitude, longitude, address, compact = false }) {
  const hasCoords = typeof latitude === "number" && typeof longitude === "number";
  const destination = hasCoords ? `${latitude},${longitude}` : encodeURIComponent(address || "");
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;

  return (
    <div className={`map-directions ${compact ? "map-directions-compact" : ""}`}>
      <div className="map-directions-thumb" role="img" aria-label={`Map location for ${address || "this property"}`}>
        <MapThumb />
        <span className="map-directions-pin">
          <PinIcon />
        </span>
      </div>

      <div className="map-directions-info">
        {address && <span className="map-directions-address">{address}</span>}
        <a
          className="btn btn-outline map-directions-btn"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <NavigateIcon /> Get Directions
        </a>
      </div>
    </div>
  );
}

function MapThumb() {
  return (
    <svg viewBox="0 0 300 140" preserveAspectRatio="xMidYMid slice" className="map-directions-svg">
      <rect width="300" height="140" fill="#e9edf1" />
      <path d="M0 40h300M0 90h300M60 0v140M160 0v140M240 0v140" stroke="#d3dae1" strokeWidth="2" />
      <rect x="18" y="12" width="30" height="18" fill="#d9e6da" />
      <rect x="80" y="46" width="36" height="22" fill="#d9e6da" />
      <rect x="200" y="80" width="40" height="24" fill="#d9e6da" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" fill="#14532d" stroke="#ffffff" strokeWidth="1.4" />
      <circle cx="12" cy="9.5" r="2.4" fill="#ffffff" />
    </svg>
  );
}
function NavigateIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M3 11l17-8-8 17-2-7-7-2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
