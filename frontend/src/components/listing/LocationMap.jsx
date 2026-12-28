import { useState } from "react";
import "./LocationMap.css";

/**
 * Location step: a map placeholder + street address field + "detect my
 * location" button.
 *
 * The map itself is a stylised placeholder — drop in a real embed here
 * (Google Maps JS API, Mapbox GL, or a static map image) keyed off
 * `latitude`/`longitude`, and update them from the map's own drag/click
 * events or from geolocation.
 *
 * Props (backend hooks):
 * - address: controlled street address string.
 * - onAddressChange(value)
 * - onDetectLocation(): called on "Detect Current" — a ready implementation
 *   using the browser Geolocation API is included below; replace the
 *   reverse-geocoding TODO with a real call (Google Geocoding API, Mapbox,
 *   OpenCage, etc).
 * - latitude / longitude: pass through once you have real coordinates, to
 *   center a real map embed.
 */
export default function LocationMap({
  address = "",
  onAddressChange = () => {},
  onDetectLocation,
  latitude,
  longitude,
}) {
  const [detecting, setDetecting] = useState(false);
  const [geoError, setGeoError] = useState(null);

  function handleDetect() {
    if (onDetectLocation) {
      onDetectLocation();
      return;
    }
    if (!navigator.geolocation) {
      setGeoError("Geolocation isn't supported in this browser.");
      return;
    }
    setDetecting(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetecting(false);
        // TODO: reverse-geocode { lat, lng } into a street address via
        // your provider of choice, then call onAddressChange(result).
        console.log("Detected coordinates:", pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setDetecting(false);
        setGeoError("Couldn't detect your location. Enter the address manually.");
      },
      { timeout: 8000 }
    );
  }

  return (
    <div className="location-map">
      <div className="location-map-visual" role="img" aria-label="Map showing the property location">
        <PlaceholderMap />
        <div className="location-pin" style={{ left: "50%", top: "48%" }}>
          <PinIcon />
        </div>
        <span className="location-map-badge">
          {latitude && longitude ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` : "Drop the pin on the exact building"}
        </span>
      </div>

      <label className="location-field">
        <span>Street Address</span>
        <div className="location-input-row">
          <input
            type="text"
            placeholder="e.g. Dennis Pritt Rd, Kilimani"
            value={address}
            onChange={(e) => onAddressChange(e.target.value)}
          />
          <button type="button" className="btn btn-outline location-detect" onClick={handleDetect} disabled={detecting}>
            {detecting ? "Detecting…" : "Detect Current"}
          </button>
        </div>
        {geoError && <span className="location-error">{geoError}</span>}
      </label>
    </div>
  );
}

function PlaceholderMap() {
  // Abstract, non-representational map illustration — swap this whole
  // component out for a live Google Maps / Mapbox embed.
  return (
    <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" className="location-map-svg">
      <rect width="600" height="260" fill="#e9edf1" />
      <path d="M0 60h600M0 130h600M0 190h600M90 0v260M230 0v260M370 0v260M500 0v260" stroke="#d3dae1" strokeWidth="3" />
      <rect x="30" y="20" width="45" height="30" fill="#d9e6da" />
      <rect x="140" y="80" width="60" height="36" fill="#d9e6da" />
      <rect x="410" y="150" width="70" height="40" fill="#d9e6da" />
      <rect x="260" y="30" width="50" height="24" fill="#cfe0da" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" fill="#14532d" stroke="#ffffff" strokeWidth="1.6" />
      <circle cx="12" cy="9.5" r="2.6" fill="#ffffff" />
    </svg>
  );
}
