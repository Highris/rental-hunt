/*import "./StatusBadge.css";

export default function StatusBadge({ status = "pending", verifiedDate, label }) {
  const defaultLabel = {
    verified: verifiedDate ? `Verified on ${verifiedDate}` : "Verified",
    pending: "Pending Approval",
    rented: "Rented",
    "hot-deal": "Hot Deal",
    premium: "Premium Partner",
  }[status];

  return (
    <span className={`status-badge status-badge-${status}`}>
      <StatusIcon status={status} />
      {label || defaultLabel}
    </span>
  );
}

function StatusIcon({ status }) {
  if (status === "verified") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" fill="currentColor" opacity="0.25" />
        <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "pending") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "hot-deal") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor" />
      </svg>
    );
  }
  if (status === "rented") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.6 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z" fill="currentColor" />
    </svg>
  );
}*/

import "./StatusBadge.css";

const LABELS = {
  verified: "Verified",
  pending: "Pending Approval",
  rejected: "Not Approved",
  rented: "Rented",
};

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString("en-GB");
}

export default function StatusBadge({ status, verifiedDate }) {
  const date = status === "verified" ? formatDate(verifiedDate) : null;

  return (
    <span className={`status-badge status-badge-${status}`}>
      <StatusIcon status={status} />
      {LABELS[status] || status}
      {date && ` on ${date}`}
    </span>
  );
}

function StatusIcon({ status }) {
  if (status === "verified") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "pending") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (status === "rented") {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="2" />
        <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}