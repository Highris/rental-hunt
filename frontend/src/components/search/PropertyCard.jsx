import StatusBadge from "../common/StatusBadge.jsx";
import MapDirections from "../common/MapDirections.jsx";
import "./PropertyCard.css";

const BADGE_ICONS = {
  "hot-deal": <BoltIcon />,
  premium: <StarIcon />,
};

/**
 * A single result card on the search page.
 *
 * listing shape:
 * {
 *   id, title, price, location, beds, baths, sqft, tags: string[], image,
 *   status: "verified" | "pending",              // drives StatusBadge + gating
 *   badge?: { type: "hot-deal" | "premium", label },  // optional promo ribbon
 *   latitude, longitude,                          // for the directions button
 *   premium: boolean, ctaLabel?: string
 * }
 *
 * Pending listings stay visible (per spec) but the primary action is
 * disabled with a short explainer instead of "View Details" / "Book Viewing" —
 * contact details and booking only unlock once verified.
 *
 * Props (backend hooks):
 * - onViewDetails(id): navigate to `/listings/${id}` (or opens a booking
 *   flow when `listing.premium` is true and the button reads "Book Viewing").
 * - onToggleFavorite(id): PATCH /api/favorites — flip the heart / saved state.
 * - isFavorited: boolean, controlled by the parent's favorites list.
 */
export default function PropertyCard({
  listing,
  onViewDetails = () => {},
  onToggleFavorite = () => {},
  isFavorited = false,
}) {
  const isPending = listing.status === "pending";
  const cta = listing.ctaLabel || (listing.premium ? "Book Viewing" : "View Details");

  return (
    <article className={`property-card ${listing.premium ? "is-premium" : ""} ${isPending ? "is-pending" : ""}`}>
      <div className="property-media">
        <img src={listing.image} alt={listing.title} loading="lazy" />

        <div className="property-badges">
          <StatusBadge status={isPending ? "pending" : "verified"} verifiedDate={listing.verifiedDate} />
          {listing.badge && (
            <span className={`property-badge property-badge-${listing.badge.type}`}>
              {BADGE_ICONS[listing.badge.type]} {listing.badge.label}
            </span>
          )}
        </div>

        <button
          className={`property-fav ${isFavorited ? "is-active" : ""}`}
          aria-label={isFavorited ? "Remove from saved" : "Save listing"}
          onClick={() => onToggleFavorite(listing.id)}
        >
          <HeartIcon filled={isFavorited} />
        </button>
      </div>

      <div className="property-body">
        <div className="property-top">
          <h3>{listing.title}</h3>
          <div className="property-price">
            {listing.totalUnits > 1 && <span className="property-price-from">from</span>}
            <span className="property-price-ccy">KES</span>
            <strong>{listing.price.toLocaleString()}</strong>
            <span className="property-price-mo">/mo</span>
          </div>
        </div>

        <p className="property-location">
          <PinIcon /> {listing.location}
        </p>
        {listing.totalUnits > 1 && (
          <p className="property-units">
            {listing.availableUnits > 0
              ? `${listing.availableUnits} of ${listing.totalUnits} units free`
              : "Fully booked"}
          </p>
        )}
        <div className="property-specs">
          <span>
            <BedIcon /> {listing.beds} {listing.beds > 1 ? "Beds" : "Bed"}
          </span>
          <span>
            <BathIcon /> {listing.baths} {listing.baths > 1 ? "Baths" : "Bath"}
          </span>
          <span>
            <RulerIcon /> {listing.sqft.toLocaleString()} sqft
          </span>
        </div>

        {listing.tags?.length > 0 && (
          <div className="property-tags">
            {listing.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}

        {isPending ? (
          <div className="property-pending-notice">
            <ClockIcon /> Pending verification — contact unlocks once approved.
          </div>
        ) : (
          <button
            className={`btn ${listing.premium ? "btn-primary-dark" : "btn-primary"} property-cta`}
            onClick={() => onViewDetails(listing.id)}
          >
            {cta}
            {listing.premium ? <CalendarIcon /> : <ArrowIcon />}
          </button>
        )}

        {(listing.latitude || listing.location) && (
          <div className="property-map">
            <MapDirections
              latitude={listing.latitude}
              longitude={listing.longitude}
              address={listing.location}
              compact
            />
          </div>
        )}
      </div>
    </article>
  );
}

function ShieldIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" fill="currentColor" opacity="0.25" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BoltIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor" />
    </svg>
  );
}
function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.6 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z"
        fill="currentColor"
      />
    </svg>
  );
}
function HeartIcon({ filled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}>
      <path
        d="M12 20s-7-4.4-9.5-8.7C.7 8 2 4.5 5.6 3.8c2-.4 3.9.5 5 2.1a5.6 5.6 0 019.9 3.5c0 5-8.5 10.6-8.5 10.6z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function BedIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M3 18v-6a2 2 0 012-2h14a2 2 0 012 2v6M3 18v2M21 18v2M3 12V8a2 2 0 012-2h4v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BathIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M4 12h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4v-3zM7 12V6a2 2 0 012-2c1 0 1.6.5 2 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 19h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function RulerIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M4 16l6-6 3 3 7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
