import "./ListingLivePreview.css";

/**
 * Read-only preview of how the listing will look once published — mirrors
 * the shape of <PropertyCard/> so the same `listing` object can later be
 * handed to both components.
 *
 * Props:
 * - listing: { title, price, area, beds, baths, sqft, image }
 * - status: "pending" | "live" | "draft" — controls the top-right badge.
 */
export default function ListingLivePreview({
  listing = {
    title: "Modern 3 Bedroom Apartment in Kilimani",
    price: 85000,
    area: "Kilimani, Nairobi",
    beds: 3,
    baths: 2,
    sqft: 1200,
    image: "",
  },
  status = "pending",
}) {
  const statusLabel = { pending: "Pending Approval", live: "Live", draft: "Draft" }[status];

  return (
    <div className="live-preview">
      <div className="live-preview-head">
        <span className="live-preview-eyebrow">Live Preview</span>
        <span className={`live-preview-status live-preview-status-${status}`}>{statusLabel}</span>
      </div>

      <div className="live-preview-media">
        {listing.image ? (
          <img src={listing.image} alt={listing.title} />
        ) : (
          <div className="live-preview-media-empty">
            <ImageIcon />
          </div>
        )}
        <button className="live-preview-fav" aria-label="Preview favorite toggle" tabIndex={-1}>
          <HeartIcon />
        </button>
      </div>

      <div className="live-preview-body">
        <div className="live-preview-top">
          <h3>{listing.title || "Your listing title"}</h3>
          <div className="live-preview-price">
            KSh {Number(listing.price || 0).toLocaleString()}
          </div>
        </div>
        <p className="live-preview-area">{listing.area || "Neighborhood, Nairobi"}</p>

        <div className="live-preview-specs">
          <span>{listing.beds || 0} Beds</span>
          <span>{listing.baths || 0} Baths</span>
          <span>{Number(listing.sqft || 0).toLocaleString()} sqft</span>
        </div>

        <div className="live-preview-skeleton" />
      </div>
    </div>
  );
}

function ImageIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="9" cy="10" r="1.6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M21 16l-5.5-5-9.5 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20s-7-4.4-9.5-8.7C.7 8 2 4.5 5.6 3.8c2-.4 3.9.5 5 2.1a5.6 5.6 0 019.9 3.5c0 5-8.5 10.6-8.5 10.6z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}
