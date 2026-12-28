import { useEffect, useRef, useState } from "react";
import { useNavigation } from "../../hooks/useNavigation.js";
import { formatRouteDistance, formatDuration } from "../../utils/geo.js";
import RentalMap from "./RentalMap.jsx";
import "./NavigationSheet.css";

const DRAG_TO_CLOSE = 70;

export default function NavigationSheet({ listing, open, onClose }) {
  const home = { lat: listing.latitude, lng: listing.longitude };
  const [mode, setMode] = useState("driving");
  const [navigating, setNavigating] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [recenter, setRecenter] = useState(0);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef(null);
  const [routeIndex, setRouteIndex] = useState(0);
  const [following, setFollowing] = useState(true);

  const { position, geoStatus, geoError, route, progress, routing, rerouting, routeError, arrived, retry, voice } =
    useNavigation({ propertyId: listing.id, home, open, navigating, mode });

  // Stop the page behind from scrolling while the sheet is up.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

    useEffect(() => {
    setRouteIndex(0);
  }, [route, mode]);
  useEffect(() => {
    if (!open) {
      setNavigating(false);
      setShowSteps(false);
    }
  }, [open]);

  function handleClose() {
    setNavigating(false);
    voice.stop();
    onClose();
  }

  function handleStart() {
    voice.unlock(); // phones need a tap before they allow speech
    setNavigating(true);
    setShowSteps(false);
  }

  function onPointerDown(e) {
    dragStart.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (dragStart.current == null) return;
    setDragY(Math.max(0, e.clientY - dragStart.current));
  }
  function onPointerUp() {
    if (dragY > DRAG_TO_CLOSE) handleClose();
    dragStart.current = null;
    setDragY(0);
  }

  if (!open) return null;

  const user = position ? { lat: position.latitude, lng: position.longitude } : null;
  const arriveBy =
    progress && !arrived
      ? new Date(Date.now() + progress.remainingSeconds * 1000).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      : null;
        const options = route?.routes || [];
  const chosen = options[routeIndex] || route;
  // The phone's own heading is best. If it has none, point along the road.
  const arrowHeading =
    position?.heading != null && !Number.isNaN(position.heading) ? position.heading : progress?.routeHeading;

  return (
    <>
      <div className="nav-sheet-backdrop" onClick={handleClose} />

      <div
        className="nav-sheet"
        style={{ transform: `translateY(${dragY}px)`, transition: dragY ? "none" : undefined }}
      >
        <div
          className="nav-sheet-handle"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onClick={handleClose}
          role="button"
          tabIndex={0}
          aria-label="Close map"
        >
          <span />
        </div>

        {navigating && progress?.step && !arrived && (
          <div className="nav-banner">
            <div className="nav-banner-distance">
              {progress.metersToTurn != null ? formatRouteDistance(progress.metersToTurn) : "—"}
            </div>
            <div className="nav-banner-text">
              <strong>{progress.step.instruction}</strong>
              {rerouting && <span>Finding a new route…</span>}
            </div>
          </div>
        )}

        {arrived && (
          <div className="nav-banner nav-banner-arrived">
            <CheckIcon />
            <div className="nav-banner-text">
              <strong>You've arrived</strong>
              <span>{listing.title}</span>
            </div>
          </div>
        )}

        <div className="nav-sheet-map">
          <RentalMap
            home={home}
            user={user}
            path={navigating && progress ? progress.remainingPath : chosen?.path}
            travelledPath={navigating && progress ? progress.travelledPath : null}
            accuracyMeters={position?.accuracy}
            heading={arrowHeading}
            navigating={navigating}
            follow={navigating && following && !arrived}
            onUserPan={() => setFollowing(false)}
            height="100%"
            recenterSignal={recenter}
          />

          <div className="nav-map-buttons">
            {voice.supported && navigating && (
              <button
                className={`nav-icon-btn ${voice.muted ? "is-off" : ""}`}
                onClick={() => voice.setMuted(!voice.muted)}
                aria-label={voice.muted ? "Turn voice on" : "Turn voice off"}
              >
                {voice.muted ? <SpeakerOffIcon /> : <SpeakerIcon />}
              </button>
            )}
              <button
              className={`nav-icon-btn ${navigating && !following ? "is-alert" : ""}`}
              onClick={() => {
                setFollowing(true);
                setRecenter((n) => n + 1);
              }}
              aria-label="Re-centre map"
            >
              <TargetIcon />
            </button> 
          </div>
        </div>

        <div className="nav-sheet-panel">
          {!navigating && (
            <div className="nav-modes" role="tablist">
              <button className={mode === "driving" ? "is-active" : ""} onClick={() => setMode("driving")}>
                <CarIcon /> Drive
              </button>
              <button className={mode === "walking" ? "is-active" : ""} onClick={() => setMode("walking")}>
                <WalkIcon /> Walk
              </button>
            </div>
          )}
          {!navigating && options.length > 1 && (
            <div className="nav-options">
              {options.map((opt) => (
                <button
                  key={opt.index}
                  className={opt.index === routeIndex ? "is-active" : ""}
                  onClick={() => setRouteIndex(opt.index)}
                >
                  <strong>{formatDuration(opt.durationSeconds)}</strong>
                  <span>
                    {opt.label} · {formatRouteDistance(opt.distanceMeters)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {geoStatus === "loading" || (geoStatus === "idle" && !position) ? (
            <p className="nav-status">Finding your location…</p>
          ) : geoError ? (
            <div className="nav-status nav-status-error">
              <p>{geoError}</p>
            </div>
          ) : routing ? (
            <p className="nav-status">Working out the route…</p>
          ) : routeError ? (
            <div className="nav-status nav-status-error">
              <p>{routeError}</p>
              <button className="btn btn-outline" onClick={retry}>
                Try Again
              </button>
            </div>
          ) : arrived ? (
            <button className="btn btn-primary nav-primary-btn" onClick={handleClose}>
              Done
            </button>
          ) : progress || route ? (
            <>
              <div className="nav-summary">
                <strong>
                  {formatDuration(navigating && progress ? progress.remainingSeconds : chosen.durationSeconds)}
                </strong>
                <span>
                  {formatRouteDistance(navigating && progress ? progress.remainingMeters : chosen.distanceMeters)}
                  {arriveBy && ` · arrive around ${arriveBy}`}
                </span>
              </div>

              {!navigating ? (
                <>
                  <button className="btn btn-primary nav-primary-btn" onClick={handleStart}>
                    <NavIcon /> Start
                  </button>
                  <p className="nav-hint">
                    Keep this open while you travel. Times don't include traffic, so check Waze in rush hour.
                  </p>
                </>
              ) : (
                <button className="btn btn-outline nav-primary-btn" onClick={() => setNavigating(false)}>
                  Stop Navigation
                </button>
              )}

              {chosen?.steps?.length > 0 && !navigating && (
                <>
                  <button className="nav-steps-toggle" onClick={() => setShowSteps((v) => !v)}>
                    {showSteps ? "Hide steps" : `See ${chosen.steps.length} steps`}
                  </button>
                  {showSteps && (
                    <ol className="nav-steps">
                      {chosen.steps.map((step, i) => (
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
        </div>
      </div>
    </>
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
function SpeakerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M5 9v6h4l5 4V5L9 9H5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M17 9.5a3.5 3.5 0 010 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function SpeakerOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M5 9v6h4l5 4V5L9 9H5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M17 10l4 4M21 10l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function NavIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M3 11l18-8-8 18-2-8-8-2z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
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
function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}