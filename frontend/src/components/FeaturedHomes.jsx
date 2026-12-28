import "./FeaturedHomes.css";

const FALLBACK_LISTINGS = [
  {
    id: "elite-heights-duplex",
    title: "Elite Heights Duplex",
    area: "Riverside, Westlands",
    price: 85000,
    beds: 2,
    baths: 2,
    tag: "High-speed WiFi",
    verified: true,
    image:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=70",
  },
  {
    id: "serene-kilimani-studio",
    title: "Serene Kilimani Studio",
    area: "Kilimani, Nairobi",
    price: 45000,
    beds: 1,
    baths: 1,
    tag: "Parking",
    verified: true,
    image:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=70",
  },
  {
    id: "karen-garden-manor",
    title: "Karen Garden Manor",
    area: "Karen, Nairobi",
    price: 220000,
    beds: 4,
    baths: 4,
    tag: "Garden",
    verified: true,
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=70",
  },
];

/**
 * Props (backend hooks):
 * - listings: array of listing objects — pass data from
 *   GET /api/listings?featured=true to replace FALLBACK_LISTINGS.
 * - onViewDetails(id): called when a card's "View Details" is clicked,
 *   e.g. navigate(`/listings/${id}`).
 * - loading / error: pass through your fetch state to show skeletons
 *   or an error message instead of cards.
 */
export default function FeaturedHomes({
  listings = FALLBACK_LISTINGS,
  onViewDetails = () => {},
  loading = false,
  error = null,
}) {
  return (
    <section className="featured" id="listings">
      <div className="container">
        <div className="featured-head">
          <div>
            <h2>Featured Verified Homes</h2>
            <p>Handpicked properties verified in the last 24 hours.</p>
          </div>
          <a href="#listings" className="featured-view-all">
            View All <ArrowIcon />
          </a>
        </div>

        {error && <p className="featured-error">Couldn't load listings right now: {error}</p>}

        <div className="featured-grid">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            : listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} onViewDetails={onViewDetails} />
              ))}
        </div>
      </div>
    </section>
  );
}

function ListingCard({ listing, onViewDetails }) {
  return (
    <article className="listing-card">
      <div className="listing-media">
        <img src={listing.image} alt={listing.title} loading="lazy" />
        {listing.verified && (
          <span className="listing-badge">
            <CheckShieldIcon /> Verified
          </span>
        )}
        <button className="listing-fav" aria-label="Save listing">
          <HeartIcon />
        </button>
      </div>

      <div className="listing-body">
        <div className="listing-top">
          <h3>{listing.title}</h3>
          <div className="listing-price">
            KSh {listing.price.toLocaleString()}
            <span>/mo</span>
          </div>
        </div>
        <p className="listing-area">{listing.area}</p>
        <div className="listing-meta">
          <span>{listing.beds} Bed{listing.beds > 1 ? "s" : ""}</span>
          <span>{listing.baths} Bath{listing.baths > 1 ? "s" : ""}</span>
          {listing.tag && <span>{listing.tag}</span>}
        </div>
        <button className="btn btn-outline listing-btn" onClick={() => onViewDetails(listing.id)}>
          View Details
        </button>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="listing-card listing-skeleton">
      <div className="listing-media skeleton-block" />
      <div className="listing-body">
        <div className="skeleton-line" style={{ width: "70%" }} />
        <div className="skeleton-line" style={{ width: "50%" }} />
        <div className="skeleton-line" style={{ width: "90%", height: 38, marginTop: 12 }} />
      </div>
    </div>
  );
}

function CheckShieldIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" fill="currentColor" opacity="0.25" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20s-7-4.4-9.5-8.7C.7 8 2 4.5 5.6 3.8c2-.4 3.9.5 5 2.1a5.6 5.6 0 019.9 3.5c0 5-8.5 10.6-8.5 10.6z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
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
