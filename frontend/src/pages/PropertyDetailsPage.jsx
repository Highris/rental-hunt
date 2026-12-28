import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import PropertyLocationMap from "../components/map/PropertyLocationMap.jsx";
import Modal from "../components/common/Modal.jsx";
import ChatBox from "../components/common/ChatBox.jsx";
import LoadingSpinner from "../components/common/LoadingSpinner.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useProperty } from "../hooks/useProperty.js";
import { useMessageThread } from "../hooks/useMessageThread.js";
import BookViewingModal from "../components/common/BookViewingModal.jsx";
import { useBookings } from "../hooks/useBookings.js";
import UnitsTable from "../components/property/UnitsTable.jsx";
import "./PropertyDetailsPage.css";

export default function PropertyDetailsPage({ onBookViewing }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listing, loading, error } = useProperty(id);
  const { isFavorited, toggleFavorite } = useFavorites();
  const { isAuthenticated } = useAuth();
  const [activeImage, setActiveImage] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const { createBooking } = useBookings();
    const [selectedUnit, setSelectedUnit] = useState(null);

  const { messages, sendMessage } = useMessageThread({
    otherUserId: listing?.owner?.id,
    propertyId: listing?.id,
  });

  function handleOpenChat() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/property/${id}` } });
      return;
    }
    setChatOpen(true);
  }
  if (loading) {
    return (
      <div className="property-details-page">
        <AppHeader activeLink="search" user={{ name: "Amina K.", avatarUrl: "" }} />
        <LoadingSpinner label="Loading listing…" />
        <MarketplaceFooter />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="property-details-page">
        <AppHeader activeLink="search" user={{ name: "Amina K.", avatarUrl: "" }} />
        <div className="container property-not-found">
          <h1>Listing not found</h1>
          <p>{error ? `Couldn't load this listing: ${error}` : "This listing may have been removed, or the link is out of date."}</p>
          <Link to="/search" className="btn btn-primary">Back to Search</Link>
        </div>
        <MarketplaceFooter />
      </div>
    );
  }

  const favorited = isFavorited(listing.id);

  const isLive = listing.status === "verified";
  const LOCKED_COPY = {
    pending: {
      title: "Pending Verification",
      body: "This listing is awaiting a physical inspection by our field team. Owner contact and booking unlock automatically once it's verified.",
    },
    rented: {
      title: "Currently Rented",
      body: "This home has been taken. Save it, or browse similar homes nearby.",
    },
    rejected: {
      title: "Not Available",
      body: "This listing didn't pass our inspection, so it can't be booked.",
    },
  };
  const locked = LOCKED_COPY[listing.status]; 
   function handleBookViewing() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/property/${id}` } });
      return;
    }
    if (isBlock && !selectedUnit) {
      document.querySelector(".units-table")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBookingOpen(true);
  }
  const units = listing.units || [];
  const isBlock = units.length > 1 || listing.totalUnits > 1;

  return (
    <div className="property-details-page">
      <AppHeader activeLink="search" user={{ name: "Amina K.", avatarUrl: "" }} />

      <div className="container property-details-inner">
        <button className="property-back" onClick={() => navigate(-1)}>
          <BackIcon /> Back to results
        </button>

        <section className="property-gallery">
          <div className="property-gallery-main">
            <img src={listing.images[activeImage]} alt={listing.title} />
            <button
              className={`property-details-fav ${favorited ? "is-active" : ""}`}
              aria-label={favorited ? "Remove from saved" : "Save listing"}
              onClick={() => toggleFavorite(listing.id)}
            >
              <HeartIcon filled={favorited} />
            </button>
          </div>
          {listing.images.length > 1 && (
            <div className="property-gallery-thumbs">
              {listing.images.map((src, i) => (
                <button
                  key={src}
                  className={i === activeImage ? "is-active" : ""}
                  onClick={() => setActiveImage(i)}
                  aria-label={`View photo ${i + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="property-details-layout">
          <main className="property-main">
            <div className="property-title-row">
              <div>
                <StatusBadge status={listing.status} verifiedDate={listing.verifiedDate} />
                <h1>{listing.title}</h1>
                <p className="property-details-location">
                  <PinIcon /> {listing.location}
                </p>
              </div>
              <div className="property-details-price">
                KES {listing.price.toLocaleString()}
                <span>/month</span>
              </div>
            </div>
             {isBlock ? (
              <section className="property-section">
                <h2>Available Units</h2>
                <p className="property-units-summary">
                  {listing.availableUnits > 0
                    ? `${listing.availableUnits} of ${listing.totalUnits} units free, from KES ${listing.price.toLocaleString()}/month`
                    : `All ${listing.totalUnits} units are currently taken`}
                </p>
                <UnitsTable units={units} selectedUnitId={selectedUnit?.id} onSelect={setSelectedUnit} />
              </section>
            ) : (
            <div className="property-specs-grid">
              <div>
                <BedIcon />
                <strong>{listing.beds}</strong>
                <span>{listing.beds === 1 ? "Bedroom" : "Bedrooms"}</span>
              </div>
              <div>
                <BathIcon />
                <strong>{listing.baths}</strong>
                <span>{listing.baths === 1 ? "Bathroom" : "Bathrooms"}</span>
              </div>
              <div>
                <RulerIcon />
                <strong>{listing.sqft.toLocaleString()}</strong>
                <span>sqft</span>
              </div>
              <div>
                <CouchIcon />
                <strong className="property-specs-text">{listing.furnishing}</strong>
                <span>Furnishing</span>
              </div>
            </div>
            )} 
            <section className="property-section">
              <h2>Description</h2>
              <p>{listing.description}</p>
            </section>

            <section className="property-section">
              <h2>Amenities</h2>
              <div className="property-amenities">
                {listing.amenities.map((a) => (
                  <span key={a}>
                    <CheckIcon /> {a}
                  </span>
                ))}
              </div>
            </section>

            <section className="property-section property-map-section">
              <h2>Location</h2>
              <PropertyLocationMap listing={listing} canNavigate={isLive} />
            </section>
          </main>

          <aside className="property-sidebar">
            <div className="property-contact-card">
              {!isLive ? (
                <div className="property-contact-pending">
                  <ClockIcon />
                  <h3>{locked?.title}</h3>
                  <p>{locked?.body}</p>
                </div>
              ) : (
                <>
                  <h3>Contact the Owner</h3>
                  <div className="property-owner">
                    <div className="property-owner-avatar" aria-hidden="true">
                      {listing.owner?.avatarUrl ? (
                        <img src={listing.owner.avatarUrl} alt="" />
                      ) : (
                        listing.owner?.name?.[0] || "?"
                      )}
                    </div>
                    <div>
                      <strong>{listing.owner?.name}</strong>
                      <span>{listing.owner?.phone}</span>
                    </div>
                  </div>
                  <button className="btn btn-outline property-message-btn" onClick={handleOpenChat}>
                    <ChatIcon /> Message Owner
                  </button>
                                    <button
                    className="btn btn-primary property-book-btn"
                    onClick={handleBookViewing}
                    disabled={isBlock && listing.availableUnits === 0}
                  >
                    <CalendarIcon />
                    {isBlock
                      ? selectedUnit
                        ? `Book Unit ${selectedUnit.label}`
                        : "Pick a Unit Above"
                      : "Book Viewing"}
                  </button>
                </>
              )}
            </div>

            {!isBlock && (
            <div className="property-deposit-card">
              <span>Deposit Required</span>
              <strong>KES {listing.deposit.toLocaleString()}</strong>
            </div>
            )}
          </aside>
        </div>
      </div>

      <MarketplaceFooter />

      <Modal open={chatOpen} onClose={() => setChatOpen(false)} title={`Message ${listing.owner?.name || "Owner"}`}>
        <ChatBox messages={messages} onSend={sendMessage} />
      </Modal>
      <BookViewingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        propertyTitle={selectedUnit ? `${listing.title} · Unit ${selectedUnit.label}` : listing.title}
        onConfirm={(viewingDate) =>
          createBooking({ propertyId: listing.id, unitId: selectedUnit?.id, viewingDate })
  }
/>
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function HeartIcon({ filled }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}>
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
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function BedIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M3 18v-6a2 2 0 012-2h14a2 2 0 012 2v6M3 18v2M21 18v2M3 12V8a2 2 0 012-2h4v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BathIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M4 12h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4v-3zM7 12V6a2 2 0 012-2c1 0 1.6.5 2 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 19h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function RulerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M4 16l6-6 3 3 7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CouchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="2" y="11" width="20" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 17v2M20 17v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 5h16v11H8l-4 4V5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}