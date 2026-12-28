import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import RentalMap from "./RentalMap.jsx";
import NavigationSheet from "./NavigationSheet.jsx";
import "./PropertyLocationMap.css";

export default function PropertyLocationMap({ listing, canNavigate }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [sheetOpen, setSheetOpen] = useState(false);
  const hasPin = listing.latitude != null && listing.longitude != null;

  const destination = hasPin ? `${listing.latitude},${listing.longitude}` : encodeURIComponent(listing.location);
  const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  const wazeUrl = hasPin
    ? `https://waze.com/ul?ll=${listing.latitude},${listing.longitude}&navigate=yes`
    : `https://waze.com/ul?q=${encodeURIComponent(listing.location)}&navigate=yes`;

  function handleOpen() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/property/${listing.id}` } });
      return;
    }
    setSheetOpen(true);
  }

  return (
    <div className="plm">
      {hasPin ? (
        <RentalMap home={{ lat: listing.latitude, lng: listing.longitude }} height={300} />
      ) : (
        <div className="plm-nopin">The owner hasn't set an exact map pin for this home yet.</div>
      )}

      <p className="plm-address">
        <PinIcon /> {listing.location}
      </p>

      {canNavigate && hasPin && (
        <div className="plm-actions">
          <button className="btn btn-primary" onClick={handleOpen}>
            <RouteIcon /> Get Directions
          </button>
          <span className="plm-external">
            Or open in{" "}
            <a href={googleUrl} target="_blank" rel="noopener noreferrer">
              Google Maps
            </a>{" "}
            ·{" "}
            <a href={wazeUrl} target="_blank" rel="noopener noreferrer">
              Waze
            </a>
          </span>
        </div>
      )}

      {!canNavigate && <p className="plm-note">Directions unlock once this home is verified.</p>}

      {hasPin && <NavigationSheet listing={listing} open={sheetOpen} onClose={() => setSheetOpen(false)} />}
    </div>
  );
}

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function RouteIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="6" cy="19" r="2.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 19H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}