import { Link } from "react-router-dom";
import "./Logo.css";

/**
 * Rental Hunt wordmark.
 * The icon doubles as the site's "verified" signature: a roofline that
 * folds into a checkmark, reused (smaller, mono) on badges throughout
 * the page so the mark and the trust language stay visually linked.
 *
 * variant="light" -> for use on the dark navy navbar / footer
 * variant="dark"  -> for use on white/light backgrounds
 */
export default function Logo({ variant = "dark", size = 32 }) {
  const isLight = variant === "light";
  const wordColor = isLight ? "#ffffff" : "var(--ink-900)";

  return (
    <Link to="/" className="logo" aria-label="Rental Hunt home">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="logo-mark"
      >
        <rect width="40" height="40" rx="10" fill={isLight ? "#ffffff" : "#14532d"} fillOpacity={isLight ? 0.08 : 1} />
        {/* roofline folding into a checkmark */}
        <path
          d="M9 20.5L15.5 14L20 18.2L30.5 8"
          stroke="#2fe0c4"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25 8H30.5V13.5"
          stroke="#2fe0c4"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 22V29.5C12 30.05 12.45 30.5 13 30.5H27C27.55 30.5 28 30.05 28 29.5V22"
          stroke="#ffffff"
          strokeOpacity={isLight ? 1 : 0.9}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="logo-word" style={{ color: wordColor }}>
        Rental<span className="logo-word-accent">Hunt</span>
      </span>
    </Link>
  );
}
