import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useProperty } from "../hooks/useProperty.js";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { useDirections } from "../hooks/useDirections.js";
import { formatRouteDistance, formatDuration } from "../utils/geo.js";
import RentalMap from "../components/map/RentalMap.jsx";
import LoadingSpinner from "../components/common/LoadingSpinner.jsx";
import "./DirectionsPage.css";

/** Full-screen route preview (/directions/:id). Level 1: no live tracking yet. */
export default function DirectionsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listing, loading: loadingListing, error: listingError } = useProperty(id);
  const { coords, status: geoStatus, error: geoError, requestLocation } = useGeolocation();
  const [mode, setMode] = useState("driving");
  const [recenter, setRecenter] = useState(0);
  const [showSteps, setShowSteps] = useState(false);
  const { route, loading: routing, error: routeError } = useDirections({ propertyId: id, from: coords, mode });

  // The tenant just tapped "Get Directions", so asking for location now is expected.
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  if (loadingListing) {
    return (
      <div className="directions-page directions-center">
        <LoadingSpinner label="Loading…" />
      </div>
    );
  }

  const hasPin = listing?.latitude != null && listing?.longitude != null;
  if (listingError || !listing || listing.status !== "verified" || !hasPin) {
    return (
      <div className="directions-page directions-center">
        <p className="directions-problem">
          {listingError
            ? `Couldn't load this home: ${listingError}`
            : !hasPin
            ? "This home doesn't have a map pin yet."
            : "Directions are only available for verified homes."}
        </p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  const home = { lat: listing.latitude, lng: listing.longitude };
  const user = coords ? { lat: coords.latitude, lng: coords.longitude } : null;
  const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${home.lat},${home.lng}`;
  const wazeUrl = `https://waze.com/ul?ll=${home.lat},${home.lng}&navigate=yes`;
  const arriveBy = route
    ? new Date(Date.now() + route.durationSeconds * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : null;

  return (
    <div className="directions-page">
      <div className="directions-topbar">
        <button className="directions-back" onClick={() => navigate(-1)} aria-label="Back">
          <BackIcon />
        </button>
        <div className="directions-dest">
          <span>Directions to</span>
          <strong>{listing.title}</strong>
        </div>
      </div>

      <div className="directions-map">
        <RentalMap home={home} user={user} path={route?.path} height="100%" recenterSignal={recenter} />

        {route && (
          <button className="directions-recenter" onClick={() => setRecenter((n) => n + 1)} aria-label="Re-center map">
            <TargetIcon />
          </button>
        )}

        <div className="directions-sheet">
          <div className="directions-modes" role="tablist">
            <button className={mode === "driving" ? "is-active" : ""} onClick={() => setMode("driving")}>
              <CarIcon /> Drive
            </button>
            <button className={mode === "walking" ? "is-active" : ""} onClick={() => setMode("walking")}>
              <WalkIcon /> Walk
            </button>
          </div>

          {geoStatus === "loading" || geoStatus === "idle" ? (
            <p className="directions-status">Finding your location…</p>
          ) : geoError ? (
            <div className="directions-status">
              <p>{geoError}</p>
              <button className="btn btn-outline" onClick={requestLocation}>
                Try Again
              </button>
            </div>
          ) : routing ? (
            <p className="directions-status">Working out the best route…</p>
          ) : routeError ? (
            <p className="directions-status directions-status-error">{routeError}</p>
          ) : route ? (
            <>
              <div className="directions-summary">
                <strong>{formatDuration(route.durationSeconds)}</strong>
                <span>
                  {formatRouteDistance(route.distanceMeters)} · arrive around {arriveBy}
                </span>
              </div>
              <p className="directions-hint">Estimate without live traffic.</p>

              {route.steps.length > 0 && (
                <>
                  <button className="directions-steps-toggle" onClick={() => setShowSteps((v) => !v)}>
                    {showSteps ? "Hide steps" : `See ${route.steps.length} steps`}
                  </button>
                  {showSteps && (
                    <ol className="directions-steps">
                      {route.steps.map((step, i) => (
                        <li key={i}>
                          <span>{step.instruction}</span>
                          {step.distanceMeters > 0 && <small>{formatRouteDistance(step.distanceMeters)}</small>}
                        </li>
                      ))}
                    </ol>
                  )}
                </>
              )}
            </>
          ) : null}

          <p className="directions-external">
            Want voice guidance? Open in{" "}
            <a href={googleUrl} target="_blank" rel="noopener noreferrer">
              Google Maps
            </a>{" "}
            or{" "}
            <a href={wazeUrl} target="_blank" rel="noopener noreferrer">
              Waze
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function TargetIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function CarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2M19 16v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="13" r="1" fill="currentColor" />
      <circle cx="16" cy="13" r="1" fill="currentColor" />
    </svg>
  );
}
function WalkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="13" cy="4" r="2" stroke="currentColor" strokeWidth="2" />
      <path d="M10 21l2-6-2-3 1-4 3 3h3M11 8l-3 3v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}