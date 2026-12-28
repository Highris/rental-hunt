import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useAdminReview } from "../hooks/useAdminReview.js";
import { formatRelativeTime } from "../utils/time.js";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import Modal from "../components/common/Modal.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import LoadingSpinner from "../components/common/LoadingSpinner.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import "./AdminDashboardPage.css";

const TABS = [
  { key: "pending", label: "Awaiting Inspection" },
  { key: "verified", label: "Verified" },
  { key: "rejected", label: "Rejected" },
];

const CHECKLIST = [
  "I visited this home in person",
  "The photos match the real home",
  "The listed amenities are really there",
  "The address and map pin are correct",
  "I confirmed the owner or manager's identity",
];

const QUICK_REASONS = [
  "The photos don't match the real home.",
  "We couldn't reach the owner to arrange an inspection.",
  "The address or map pin is wrong.",
  "Some listed amenities are not there.",
];

/** Field team page: inspect pending homes and verify or reject them. */
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("pending");
  const { properties, counts, loading, error, verify, reject } = useAdminReview(tab);
  const [verifying, setVerifying] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  return (
    <div className="admin-page">
      <AppHeader activeLink="none" />

      <div className="container admin-inner">
        <header className="admin-head">
          <h1>Verification Queue</h1>
          <p>
            Signed in as {user?.name || "an inspector"}. Every home must be checked in person before it goes live.
          </p>
        </header>

        <div className="admin-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              className={tab === t.key ? "is-active" : ""}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              <span className="admin-tab-count">{counts[t.key] ?? 0}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading homes…" />
        ) : error ? (
          <p className="admin-error">Couldn't load the queue: {error}</p>
        ) : properties.length === 0 ? (
          <EmptyState
            title={tab === "pending" ? "Nothing waiting" : "Nothing here yet"}
            body={tab === "pending" ? "All submitted homes have been reviewed." : "Reviewed homes will show here."}
          />
        ) : (
          <div className="admin-list">
            {properties.map((p) => (
              <AdminPropertyCard
                key={p.id}
                property={p}
                onVerify={() => setVerifying(p)}
                onReject={() => setRejecting(p)}
              />
            ))}
          </div>
        )}
      </div>

      <MarketplaceFooter />

      {verifying && (
        <VerifyModal property={verifying} onClose={() => setVerifying(null)} onConfirm={() => verify(verifying.id)} />
      )}
      {rejecting && (
        <RejectModal
          property={rejecting}
          onClose={() => setRejecting(null)}
          onConfirm={(reason) => reject(rejecting.id, reason)}
        />
      )}
    </div>
  );
}

function AdminPropertyCard({ property: p, onVerify, onReject }) {
  const hasPin = p.latitude != null && p.longitude != null;
  const mapsUrl = hasPin ? `https://www.google.com/maps?q=${p.latitude},${p.longitude}` : null;
  const extraPhotos = p.images.length - 4;

  return (
    <article className="admin-card">
      <div className="admin-card-photos">
        {p.images.slice(0, 4).map((src, i) => (
          <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="admin-card-photo">
            <img src={src} alt={`Photo ${i + 1}`} />
            {i === 3 && extraPhotos > 0 && <span>+{extraPhotos}</span>}
          </a>
        ))}
        {p.images.length === 0 && <div className="admin-card-nophoto">No photos</div>}
      </div>

      <div className="admin-card-body">
        <div className="admin-card-top">
          <div>
            <StatusBadge status={p.status} verifiedDate={p.verifiedDate} />
            <h3>{p.title}</h3>
            <p>{p.location}</p>
          </div>
          <strong className="admin-card-price">KES {p.price.toLocaleString()}/mo</strong>
        </div>

        <p className="admin-card-specs">
          {p.propertyType} · {p.beds} bed · {p.baths} bath
          {p.sqft ? ` · ${p.sqft.toLocaleString()} sqft` : ""} · {p.furnishing} · Deposit KES{" "}
          {p.deposit.toLocaleString()}
        </p>

        <p className="admin-card-desc">{p.description || "No description given."}</p>

        {p.amenities.length > 0 && (
          <div className="admin-card-amenities">
            {p.amenities.map((a) => (
              <span key={a}>{a}</span>
            ))}
          </div>
        )}

        <div className="admin-card-owner">
          <span>Owner</span>
          <strong>{p.owner.name}</strong>
          {p.owner.phone && <a href={`tel:${p.owner.phone}`}>{p.owner.phone}</a>}
          {p.owner.email && <a href={`mailto:${p.owner.email}`}>{p.owner.email}</a>}
        </div>

        <div className="admin-card-meta">
          <span>Submitted {formatRelativeTime(p.createdAt)}</span>
          {hasPin ? (
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              Open location in Maps
            </a>
          ) : (
            <span className="admin-card-warn">No map pin set</span>
          )}
          <Link to={`/property/${p.id}`} target="_blank">
            View as tenant
          </Link>
        </div>

        {p.status === "rejected" && p.rejectionReason && (
          <p className="admin-card-reason">Reason given: {p.rejectionReason}</p>
        )}

        {p.status !== "rejected" && (
          <div className="admin-card-actions">
            <button className="btn btn-outline admin-reject-btn" onClick={onReject}>
              {p.status === "verified" ? "Take Down" : "Reject"}
            </button>
            {p.status === "pending" && (
              <button className="btn btn-primary" onClick={onVerify}>
                Mark as Verified
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

function VerifyModal({ property, onClose, onConfirm }) {
  const [checked, setChecked] = useState(CHECKLIST.map(() => false));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const allChecked = checked.every(Boolean);

  function toggle(i) {
    setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  }

  async function handleConfirm() {
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal open onClose={onClose} title="Verify this home">
      <div className="admin-modal">
        <p className="admin-modal-property">{property.title}</p>
        <p className="admin-modal-note">Tick every box. Tenants trust this badge, so only verify what you have seen.</p>
        <div className="admin-checklist">
          {CHECKLIST.map((item, i) => (
            <label key={item} className="admin-check">
              <input type="checkbox" checked={checked[i]} onChange={() => toggle(i)} />
              {item}
            </label>
          ))}
        </div>
        {error && <p className="admin-error">{error}</p>}
        <button className="btn btn-primary admin-modal-submit" disabled={!allChecked || submitting} onClick={handleConfirm}>
          {submitting ? "Verifying…" : "Confirm Verified"}
        </button>
      </div>
    </Modal>
  );
}

function RejectModal({ property, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleConfirm() {
    if (reason.trim().length < 10) {
      setError("Please give the owner a clear reason (at least 10 characters).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={property.status === "verified" ? "Take this home down" : "Reject this home"}>
      <div className="admin-modal">
        <p className="admin-modal-property">{property.title}</p>
        <p className="admin-modal-note">The owner will see this reason, so they know what to fix.</p>

        <div className="admin-quick-reasons">
          {QUICK_REASONS.map((r) => (
            <button key={r} type="button" onClick={() => setReason(r)}>
              {r}
            </button>
          ))}
        </div>

        <textarea
          className="admin-reason-input"
          rows={4}
          placeholder="Explain what's wrong…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        {error && <p className="admin-error">{error}</p>}
        <button className="btn btn-primary admin-modal-submit admin-reject-confirm" disabled={submitting} onClick={handleConfirm}>
          {submitting ? "Saving…" : "Confirm"}
        </button>
      </div>
    </Modal>
  );
}