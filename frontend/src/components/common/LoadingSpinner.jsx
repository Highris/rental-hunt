import "./LoadingSpinner.css";

export default function LoadingSpinner({ label = "Loading…", size = "md" }) {
  return (
    <div className={`loading-spinner loading-spinner-${size}`} role="status" aria-live="polite">
      <span className="loading-spinner-ring" aria-hidden="true" />
      {label && <span className="loading-spinner-label">{label}</span>}
    </div>
  );
}
