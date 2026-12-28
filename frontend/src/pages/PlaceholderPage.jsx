import { Link } from "react-router-dom";
import "./PlaceholderPage.css";

/**
 * Used for routes that are linked from the UI but have no design yet
 * (Privacy Policy, Terms of Service, Help Center, Forgot Password).
 * Swap each one out for a real page as it gets designed.
 */
export default function PlaceholderPage({ title = "Coming Soon" }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-card">
        <span className="eyebrow placeholder-eyebrow">Rental Hunt</span>
        <h1>{title}</h1>
        <p>This page hasn't been designed yet — check back soon.</p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
