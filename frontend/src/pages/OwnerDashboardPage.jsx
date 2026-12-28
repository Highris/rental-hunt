import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useOwnerDashboard } from "../hooks/useOwnerDashboard.js";
import { useBookings } from "../hooks/useBookings.js";
import { useMessageThreads } from "../hooks/useMessageThreads.js";
import { formatRelativeTime } from "../utils/time.js";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import OwnerSidebar from "../components/dashboard/OwnerSidebar.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import LoadingSpinner from "../components/common/LoadingSpinner.jsx";
import MessengerPanel from "../components/common/MessengerPanel.jsx";
import ProfileForm from "../components/common/ProfileForm.jsx";
import { OWNER_EARNINGS } from "../data/mockDashboardData.js";
import "./OwnerDashboardPage.css";

const PAGE_SIZE = 3;

function formatShortDate(date) {
  return date ? new Date(date).toLocaleDateString("en-GB") : undefined;
}

/**
 * Owner dashboard (`/dashboard/owner`).
 * Listings, activity, bookings, and messages are real data.
 * Earnings are still sample figures until payments are built.
 */
export default function OwnerDashboardPage({
  earnings = OWNER_EARNINGS,
  onWithdraw = () => console.log("Withdraw to M-Pesa"),
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { listings, activity, loading, error, deleteListing, setListingStatus } = useOwnerDashboard();
  const { bookings, updateBooking } = useBookings();
  const { threads } = useMessageThreads();

  const location = useLocation();
const [flash, setFlash] = useState(location.state?.flash || null);

// Clear the message from browser history, so it doesn't come back on refresh.
useEffect(() => {
  if (location.state?.flash) navigate(location.pathname, { replace: true, state: null });
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);

  const [section, setSection] = useState("dashboard");
  const [selectedThread, setSelectedThread] = useState(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => listings.filter((l) => l.title.toLowerCase().includes(query.toLowerCase())),
    [listings, query]
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages); // stays valid after a delete
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const verifiedCount = listings.filter((l) => l.status === "verified").length;
  const pendingCount = listings.filter((l) => l.status === "pending").length;
  const now = new Date();
  const newThisMonth = listings.filter((l) => {
    const d = new Date(l.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const unreadMessages = threads.reduce((sum, t) => sum + t.unreadCount, 0);
  const pendingRequests = bookings.filter((b) => b.status === "pending").length;

  function goToSection(key) {
    setSection(key);
    if (key !== "inquiries") setSelectedThread(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openThread(thread) {
    setSelectedThread(thread);
    goToSection("inquiries");
  }

  function handleEdit(listing) {
  navigate(`/list-property?edit=${listing.id}`);
}

  async function handleDelete(listing) {
    if (!window.confirm(`Remove "${listing.title}"? This can't be undone.`)) return;
    try {
      await deleteListing(listing.id);
    } catch (err) {
      window.alert(`Couldn't delete: ${err.message}`);
    }
  }

  async function handleStatusChange(listing, status) {
    const label = status === "rented" ? "mark as rented" : "relist";
    if (!window.confirm(`${label[0].toUpperCase() + label.slice(1)} "${listing.title}"?`)) return;
    try {
      await setListingStatus(listing.id, status);
    } catch (err) {
      window.alert(`Couldn't update: ${err.message}`);
    }
  }

  return (
    <div className="owner-dashboard">
      <AppHeader activeLink="none" />

      <div className="owner-dashboard-body">
        <OwnerSidebar
          active={section}
          onNavigate={goToSection}
          badges={{ inquiries: unreadMessages, bookings: pendingRequests }}
        />

        <div className="owner-dashboard-main container">
          <div className="owner-dashboard-head">
            <div>
              <h1>Welcome back, {user?.name ? user.name.split(" ")[0] : "there"}</h1>
                <p>
                  {user?.name
                    ? "Here is what's happening with your properties today."
                    : "Add your name under Profile, so tenants know who they're talking to."}
                </p>
            </div>
            <button className="btn btn-primary" onClick={() => navigate("/list-property")}>
              <PlusIcon /> Create New Listing
            </button>
          </div>
          {flash && (
            <div className="owner-flash">
              <span>{flash}</span>
              <button aria-label="Dismiss" onClick={() => setFlash(null)}>
                ×
              </button>
            </div>
          )}

          {section === "dashboard" && (
            <>
              <div className="dashboard-stats">
                <StatCard icon={<HomeIcon />} label="Total Listings" value={listings.length} tag={`+${newThisMonth} this month`} tint="green" />
                <StatCard icon={<ClockIcon />} label="Pending Approval" value={pendingCount} tag={pendingCount ? "Awaiting inspection" : "All clear"} tint="orange" />
                <StatCard icon={<ShieldIcon />} label="Verified Assets" value={verifiedCount} tag="Live to tenants" tint="blue" />
                <StatCard icon={<ChatIcon />} label="Active Inquiries" value={threads.length} tag={unreadMessages ? `${unreadMessages} unread` : "All caught up"} tint="navy" />
              </div>

              <section className="owner-listings-panel">
                <div className="owner-listings-head">
                  <h2>My Listings</h2>
                  <div className="owner-listings-search">
                    <SearchIcon />
                    <input
                      type="text"
                      placeholder="Filter listings…"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>

                {loading ? (
                  <LoadingSpinner label="Loading your listings…" />
                ) : error ? (
                  <p className="owner-dashboard-error">Couldn't load listings: {error}</p>
                ) : filtered.length ? (
                  <>
                    <div className="owner-listings-table">
                      <div className="owner-listings-row owner-listings-row-head">
                        <span>Property</span>
                        <span>Status</span>
                        <span>Price/Rent</span>
                        <span>Inquiries</span>
                        <span>Actions</span>
                      </div>

                      {pageItems.map((listing) => (
                        <div className="owner-listings-row" key={listing.id}>
                          <div className="owner-listings-property">
                            {listing.image && <img src={listing.image} alt="" />}
                            <div>
                              <h4 className={listing.status === "rented" ? "is-rented" : ""}>{listing.title}</h4>
                              <span>{listing.location}</span>
                              {listing.status === "rejected" && listing.rejectionReason && (
                                <span className="owner-listings-reason">
                                  Not approved: {listing.rejectionReason} Edit to fix and resubmit.
                                </span>
                              )}
                            </div>
                          </div>
                          <StatusBadge status={listing.status} verifiedDate={listing.verifiedDate} />
                          <div className="owner-listings-price">
                            KES {listing.price.toLocaleString()}
                            <span>per month</span>
                          </div>
                          <div className="owner-listings-inquiries">
                            {listing.status === "rented" ? (
                              "Lease active"
                            ) : (
                              <>
                                {listing.inquiries
                                  ? `${listing.inquiries} ${listing.inquiries === 1 ? "inquiry" : "inquiries"}`
                                  : "No inquiries yet"}
                                {listing.pendingBookings > 0 && (
                                  <span className="owner-listings-requests">
                                    {listing.pendingBookings} viewing {listing.pendingBookings === 1 ? "request" : "requests"}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                          <div className="owner-listings-actions">
                            <button aria-label="Edit listing" title="Edit" onClick={() => handleEdit(listing)}>
                              <EditIcon />
                            </button>
                            {listing.status === "verified" && (
                              <button aria-label="Mark as rented" title="Mark as rented" onClick={() => handleStatusChange(listing, "rented")}>
                                <LockIcon />
                              </button>
                            )}
                            {listing.status === "rented" && (
                              <button aria-label="Relist" title="Relist" onClick={() => handleStatusChange(listing, "verified")}>
                                <HomeIcon />
                              </button>
                            )}
                            <button aria-label="Delete listing" title="Delete" className="owner-listings-delete" onClick={() => handleDelete(listing)}>
                              <TrashIcon />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="owner-listings-footer">
                      <span>
                        Showing {pageItems.length} of {filtered.length} listings
                      </span>
                      <div className="owner-listings-pager">
                        <button disabled={safePage === 1} onClick={() => setPage(safePage - 1)} aria-label="Previous page">
                          <ChevronLeftIcon />
                        </button>
                        <button disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)} aria-label="Next page">
                          <ChevronRightIcon />
                        </button>
                      </div>
                    </div>
                  </>
                ) : listings.length ? (
                  <EmptyState icon={<HomeIcon />} title="No listings match that filter" body="Try a different search term." />
                ) : (
                  <EmptyState
                    icon={<HomeIcon />}
                    title="You haven't listed a home yet"
                    body="Add your first property. Our team will inspect it before it goes live."
                    action={
                      <button className="btn btn-primary" onClick={() => navigate("/list-property")}>
                        List a Property
                      </button>
                    }
                  />
                )}
              </section>

              <div className="owner-dashboard-columns">
                <section className="owner-activity-panel">
                  <h2>Recent Activity</h2>
                  {activity.length === 0 ? (
                    <p className="owner-activity-empty">Nothing yet. Messages and viewing requests will show here.</p>
                  ) : (
                    <ul>
                      {activity.map((item) => (
                        <li key={item.id}>
                          <span className={`owner-activity-icon owner-activity-icon-${item.kind}`}>
                            {item.kind === "booking" ? <CalendarIcon /> : <ActivityIcon kind={item.kind} />}
                          </span>
                          <div className="owner-activity-body">
                            <p>
                              {item.actor && <strong>{item.actor} </strong>}
                              {item.action} {item.target && <strong>{item.target}</strong>}
                              {item.suffix && ` ${item.suffix}`}
                            </p>
                            {item.quote && <p className="owner-activity-quote">&ldquo;{item.quote}&rdquo;</p>}
                            <span className="owner-activity-time">{formatRelativeTime(item.time)}</span>
                          </div>
                          {item.thread && (
                            <button className="owner-activity-reply" onClick={() => openThread(item.thread)}>
                              Reply
                            </button>
                          )}
                          {item.kind === "booking" && (
                            <button className="owner-activity-reply" onClick={() => goToSection("bookings")}>
                              Review
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="owner-earnings-panel">
                  <h2>Earnings</h2>
                  <span className="owner-earnings-label">Current Balance</span>
                  <strong className="owner-earnings-balance">KES {earnings.balance.toLocaleString()}</strong>

                  <div className="owner-earnings-row">
                    <span>Scheduled Payout</span>
                    <span>{earnings.scheduledPayout}</span>
                  </div>
                  <div className="owner-earnings-row">
                    <span>Platform Fee ({earnings.platformFeePct}%)</span>
                    <span className="owner-earnings-fee">- KES {earnings.platformFee.toLocaleString()}</span>
                  </div>

                  <p className="owner-earnings-note">Sample figures. Real earnings appear once M-Pesa payments go live.</p>

                  <button className="btn owner-earnings-withdraw" onClick={onWithdraw}>
                    Withdraw to M-Pesa
                  </button>
                </section>
              </div>
            </>
          )}

          {section === "inquiries" && (
            <section className="owner-listings-panel owner-inquiries-panel">
              <h2>Inquiries &amp; Messages</h2>
              <MessengerPanel
                selectedThread={selectedThread}
                onSelectThread={setSelectedThread}
                emptyTitle="No inquiries yet"
                emptyBody="When a tenant messages you about a listing, it'll show up here."
              />
            </section>
          )}

          {section === "bookings" && (
            <section className="owner-listings-panel">
              <h2>Viewing Requests</h2>
              {bookings.length ? (
                <div className="owner-bookings-list">
                  {bookings.map((b) => (
                    <div className="owner-booking-row" key={b.id}>
                      {b.image && <img src={b.image} alt="" />}
                      <div className="owner-booking-body">
                                      <h4>
                {b.title}
                {b.unitLabel && <span className="owner-booking-unit">Unit {b.unitLabel}</span>}
              </h4>
                        <p>
                          {b.tenantName} · {b.tenantPhone}
                        </p>
                        <span className="owner-booking-date">
                          {new Date(b.viewingDate).toLocaleString([], {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="owner-booking-actions">
                        {b.status === "pending" ? (
                          <>
                            <button className="btn btn-primary" onClick={() => updateBooking(b.id, { status: "approved" })}>
                              Approve
                            </button>
                            <button className="btn btn-outline" onClick={() => updateBooking(b.id, { status: "rejected" })}>
                              Decline
                            </button>
                          </>
                        ) : (
                          <span className={`owner-booking-status owner-booking-status-${b.status}`}>
                            {b.status === "approved" ? "Approved" : b.status === "rejected" ? "Declined" : "Completed"}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<CalendarIcon />} title="No viewing requests yet" body="When a tenant asks to view one of your homes, it will show here." />
              )}
            </section>
          )}

          {section === "payments" && (
            <section className="owner-listings-panel">
              <EmptyState icon={<WalletIcon />} title="Payment history" body="Full M-Pesa payout history and receipts will appear here." />
            </section>
          )}

          {section === "profile" && (
            <section className="owner-listings-panel">
              <h2>Profile Settings</h2>
              <ProfileForm />
            </section>
          )}

        </div>
      </div>

      <MarketplaceFooter />
    </div>
    
  );
}

function ActivityIcon({ kind }) {
  if (kind === "verified") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "payment") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3 9h18" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 5h16v11H8l-4 4V5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 11l8-7 8 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 001 1h10a1 1 0 001-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 5h16v11H8l-4 4V5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function WalletIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 13h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 9h18" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M12 20h9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m2 0v13a1 1 0 01-1 1H8a1 1 0 01-1-1V7h10z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChevronLeftIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChevronRightIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
