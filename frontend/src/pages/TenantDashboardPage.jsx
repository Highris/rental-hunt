import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { useBookings } from "../hooks/useBookings.js";
import { useMessageThreads } from "../hooks/useMessageThreads.js";
import { getDistanceKm, formatDistance } from "../utils/geo.js";
import { formatDayDivider, formatMessageTimestamp } from "../utils/time.js";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import InboxModal from "../components/common/InboxModal.jsx";
import BookViewingModal from "../components/common/BookViewingModal.jsx";
import { useProperties } from "../hooks/useProperties.js";
import { TENANT_BILLING } from "../data/mockDashboardData.js";
import Modal from "../components/common/Modal.jsx";
import ProfileForm from "../components/common/ProfileForm.jsx";
import "./TenantDashboardPage.css";

const STATUS_LABELS = {
  pending: "Awaiting Approval",
  approved: "Approved",
  rejected: "Declined",
  completed: "Completed",
};

function formatViewingDate(date) {
  if (!date) return "Date not set";
  const time = new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return `${formatDayDivider(date)}, ${time}`;
}

/**
 * Tenant dashboard (`/dashboard/tenant`).
 * Bookings and messages are real data. Billing and saved/nearby homes
 * still use mock data for now.
 */
export default function TenantDashboardPage({
  billing = TENANT_BILLING,
  savedListings,
  onPayDeposit = (id) => console.log("Pay deposit for booking:", id),
  onPayRent = () => console.log("Pay rent via M-Pesa"),
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { favorites, toggleFavorite } = useFavorites();
  const { listings: allListings } = useProperties({ limit: 50 });
  const { bookings, updateBooking, cancelBooking } = useBookings();
  const { threads } = useMessageThreads();
  const { coords, status: geoStatus, error: geoError, requestLocation, reset: resetGeo } = useGeolocation();

  const [rescheduling, setRescheduling] = useState(null);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [savedView, setSavedView] = useState("grid");
  const [searchValue, setSearchValue] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const saved = savedListings || favorites;

  const nearbyHomes = useMemo(() => {
  if (!coords) return [];
  return allListings
    .map((l) => ({
      ...l,
      distanceKm: getDistanceKm(coords.latitude, coords.longitude, l.latitude, l.longitude),
    }))
    .filter((l) => l.distanceKm != null)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 4);
}, [coords, allListings]);


  const billingTotal = billing.lineItems.reduce((sum, item) => sum + item.amount, 0);

  function handleCancelBooking(booking) {
    const message =
      booking.status === "rejected"
        ? `Remove the declined request for ${booking.title}?`
        : `Cancel your viewing request for ${booking.title}?`;
    if (!window.confirm(message)) return;
    cancelBooking(booking.id);
  }

  function renderBookingFooter(booking) {
    // Approved, deposit still owed
    if (booking.status === "approved" && booking.awaitingPayment) {
      return (
        <>
          <span>
            <ClockIcon /> Awaiting Payment
          </span>
          <div className="tenant-booking-links">
            <button className="tenant-booking-link tenant-booking-cancel" onClick={() => handleCancelBooking(booking)}>
              Cancel
            </button>
            <button className="btn btn-primary tenant-booking-action" onClick={() => onPayDeposit(booking.id)}>
              Pay Deposit
            </button>
          </div>
        </>
      );
    }

    // Declined by the owner
    if (booking.status === "rejected") {
      return (
        <>
          <span>
            <CalendarIcon /> {formatViewingDate(booking.viewingDate)}
          </span>
          <button className="tenant-booking-link tenant-booking-cancel" onClick={() => handleCancelBooking(booking)}>
            Remove
          </button>
        </>
      );
    }

    // Finished
    if (booking.status === "completed") {
      return (
        <span>
          <CalendarIcon /> {formatViewingDate(booking.viewingDate)}
        </span>
      );
    }

    // Pending (or approved with nothing owed)
    return (
      <>
        <span>
          <CalendarIcon /> {formatViewingDate(booking.viewingDate)}
        </span>
        <div className="tenant-booking-links">
          <button className="tenant-booking-link" onClick={() => setRescheduling(booking)}>
            Reschedule
          </button>
          <button className="tenant-booking-link tenant-booking-cancel" onClick={() => handleCancelBooking(booking)}>
            Cancel
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="tenant-dashboard">
      <AppHeader
        activeLink="none"
        showSearch
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        searchPlaceholder="Search saved…"
      />

      <div className="container tenant-dashboard-inner">
        <header className="tenant-dashboard-head">
            <div>
              <h1>Welcome back, {user?.name ? user.name.split(" ")[0] : "there"}</h1>
                <p>
                  {user?.name
                    ? "Manage your active applications and track your saved properties."
                    : "Add your name in Edit Profile, so owners know who they're talking to."}
                </p>
            </div>
            <button className="btn btn-outline" onClick={() => setProfileOpen(true)}>
              Edit Profile
            </button>
        </header>

        <div className="tenant-dashboard-layout">
          <main className="tenant-dashboard-main">
            <section className="tenant-section">
              <div className="tenant-section-head">
                <h2>Active Bookings</h2>
                <button className="tenant-view-all" onClick={() => navigate("/search")}>
                  Find More Homes
                </button>
              </div>

              {bookings.length ? (
                <div className="tenant-bookings-grid">
                  {bookings.map((booking) => (
                    <div className="tenant-booking-card" key={booking.id}>
                      <div className="tenant-booking-top">
                        {booking.image && <img src={booking.image} alt="" />}
                        <div>
                          <h3>{booking.title}</h3>
                          {booking.unitLabel && (
                            <span className="tenant-booking-unit">Unit {booking.unitLabel}</span>
                          )}
                          <p>{booking.location}</p>  
                          <span className={`tenant-booking-pill tenant-booking-pill-${booking.status}`}>
                            {STATUS_LABELS[booking.status] || booking.status}
                          </span>
                        </div>
                      </div>
                      <div className="tenant-booking-footer">{renderBookingFooter(booking)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<CalendarIcon />} title="No active bookings" body="Book a viewing on any verified listing to see it here." />
              )}
            </section>

            <section className="tenant-section">
              <div className="tenant-section-head">
                <h2>Homes Near Me</h2>
                {geoStatus === "success" && (
                  <button className="tenant-view-all" onClick={resetGeo}>
                    Reset
                  </button>
                )}
              </div>

              {geoStatus === "success" ? (
                nearbyHomes.length ? (
                  <div className="tenant-nearme-grid">
                    {nearbyHomes.map((home) => (
                      <button key={home.id} className="tenant-nearme-card" onClick={() => navigate(`/property/${home.id}`)}>
                        <img src={home.images[0]} alt={home.title} />
                        <div className="tenant-nearme-body">
                          <strong>{home.title}</strong>
                          <span>{home.location}</span>
                          <div className="tenant-nearme-meta">
                            <span className="tenant-nearme-price">KES {home.price.toLocaleString()}/mo</span>
                            <span className="tenant-nearme-distance">{formatDistance(home.distanceKm)}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={<PinIcon />} title="No listings with location data nearby" body="Try again once more verified homes have coordinates set." />
                )
              ) : (
                <div className="tenant-nearme-prompt">
                  <div className="tenant-nearme-prompt-icon">
                    <PinIcon />
                  </div>
                  <div className="tenant-nearme-prompt-copy">
                    <h3>Find rentals near your current location</h3>
                    <p>We'll ask your browser for permission, then sort verified homes by distance from you.</p>
                  </div>
                  <button className="btn btn-primary" onClick={requestLocation} disabled={geoStatus === "loading"}>
                    {geoStatus === "loading" ? "Finding you…" : "Use My Location"}
                  </button>
                </div>
              )}
              {geoError && <p className="tenant-nearme-error">{geoError}</p>}
            </section>

            <section className="tenant-section">
              <div className="tenant-section-head">
                <h2>Saved Properties</h2>
                <div className="tenant-view-toggle">
                  <button aria-label="Grid view" className={savedView === "grid" ? "is-active" : ""} onClick={() => setSavedView("grid")}>
                    <GridIcon />
                  </button>
                  <button aria-label="List view" className={savedView === "list" ? "is-active" : ""} onClick={() => setSavedView("list")}>
                    <ListIcon />
                  </button>
                </div>
              </div>

              {saved.length ? (
                <div className={`tenant-saved-grid tenant-saved-${savedView}`}>
                  {saved.map((listing) => (
                    <div className="tenant-saved-card" key={listing.id}>
                      <div className="tenant-saved-media">
                        <img src={listing.images[0]} alt={listing.title} />
                        <button className="tenant-saved-fav" aria-label="Remove from saved" onClick={() => toggleFavorite(listing.id)}>
                          <HeartIcon />
                        </button>
                      </div>
                      <div className="tenant-saved-body">
                        <div className="tenant-saved-price-row">
                          <strong>KES {listing.price.toLocaleString()}/mo</strong>
                          {listing.status === "verified" && <span className="tenant-saved-verified">Verified</span>}
                        </div>
                        <button className="tenant-saved-title" onClick={() => navigate(`/property/${listing.id}`)}>
                          {listing.title}
                        </button>
                        <p>{listing.location}</p>
                        <div className="tenant-saved-specs">
                          <span>
                            <BedIcon /> {listing.beds}
                          </span>
                          <span>
                            <BathIcon /> {listing.baths}
                          </span>
                          <span>
                            <RulerIcon /> {listing.sqft}m²
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button className="tenant-saved-explore" onClick={() => navigate("/search")}>
                    <SearchIcon />
                    Explore more rentals
                  </button>
                </div>
              ) : (
                <EmptyState
                  icon={<HeartIcon />}
                  title="No saved properties yet"
                  body="Tap the heart on any listing to save it here."
                  action={
                    <button className="btn btn-primary" onClick={() => navigate("/search")}>
                      Browse Rentals
                    </button>
                  }
                />
              )}
            </section>
          </main>

          <aside className="tenant-dashboard-sidebar">
            <div className="tenant-payment-card">
              <div className="tenant-payment-top">
                <span>Upcoming Payment</span>
                <WalletChipIcon />
              </div>
              <p className="tenant-payment-property">{billing.propertyTitle}</p>
              <strong>KES {billingTotal.toLocaleString()}</strong>
              <div className="tenant-payment-meta">
                <span>Total Due</span>
                <span>Due in {billing.dueInDays} days</span>
              </div>

              <ul className="tenant-payment-items">
                {billing.lineItems.map((item) => (
                  <li key={item.key}>
                    <span>{item.label}</span>
                    <span>KES {item.amount.toLocaleString()}</span>
                  </li>
                ))}
              </ul>

              <div className="tenant-payment-progress">
                <div style={{ width: `${billing.progressPct}%` }} />
              </div>
              <button className="tenant-payment-btn" onClick={onPayRent}>
                Pay with M-Pesa
              </button>
            </div>

            <div className="tenant-messages-card">
              <div className="tenant-messages-head">
                <h3>Messages</h3>
                {threads.some((t) => t.unreadCount > 0) && (
                  <span className="tenant-messages-badge">
                    {threads.reduce((sum, t) => sum + t.unreadCount, 0)} New
                  </span>
                )}
              </div>
              <div className="tenant-messages-list">
                {threads.length === 0 ? (
                  <p className="tenant-messages-empty">No conversations yet.</p>
                ) : (
                  threads.slice(0, 3).map((t) => (
                    <div className="tenant-message-row" key={t.id}>
                      <div className="tenant-message-avatar">
                        {t.otherUserAvatar ? <img src={t.otherUserAvatar} alt="" /> : t.otherUserName[0]}
                      </div>
                      <div className="tenant-message-body">
                        <div className="tenant-message-top">
                          <strong>{t.otherUserName}</strong>
                          <span>{formatMessageTimestamp(t.lastMessageAt)}</span>
                        </div>
                        <p>{t.lastMessage}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <button className="tenant-messages-open" onClick={() => setInboxOpen(true)}>
                Open Inbox
              </button>
            </div>

            <div className="tenant-tip-card">
              <span>
                <PinIcon /> Rental Tip
              </span>
              <p>Always record a video walk-through of the property on your first day to ensure your security deposit is protected.</p>
            </div>
          </aside>
        </div>
      </div>

      <MarketplaceFooter />

      <InboxModal open={inboxOpen} onClose={() => setInboxOpen(false)} />
        <Modal open={profileOpen} onClose={() => setProfileOpen(false)} title="Edit Profile">
          <ProfileForm onSaved={() => setProfileOpen(false)} />
        </Modal>

      {/* key forces a fresh date each time you reschedule a different booking */}
      <BookViewingModal
        key={rescheduling?.id || "none"}
        open={Boolean(rescheduling)}
        onClose={() => setRescheduling(null)}
        propertyTitle={rescheduling?.title}
        initialDate={rescheduling?.viewingDate}
        title="Reschedule Viewing"
        confirmLabel="Request New Date"
        onConfirm={(viewingDate) => updateBooking(rescheduling.id, { viewingDate })}
      />
    </div>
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
function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function ListIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 20s-7-4.4-9.5-8.7C.7 8 2 4.5 5.6 3.8c2-.4 3.9.5 5 2.1a5.6 5.6 0 019.9 3.5c0 5-8.5 10.6-8.5 10.6z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}
function BedIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M3 18v-6a2 2 0 012-2h14a2 2 0 012 2v6M3 18v2M21 18v2M3 12V8a2 2 0 012-2h4v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BathIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M4 12h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4v-3zM7 12V6a2 2 0 012-2c1 0 1.6.5 2 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function RulerIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M4 16l6-6 3 3 7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function WalletChipIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 13h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="9.5" r="2.3" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}