import Logo from "../Logo.jsx";
import "./AuthLayout.css";

/**
 * Shared split-screen shell for /login, /register, /verify-otp — a form
 * panel on one side, a quiet brand panel on the other, so the three auth
 * screens read as one flow instead of three unrelated pages.
 */
export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="auth-layout">
      <div className="auth-panel">
        <div className="auth-panel-inner">
          <Logo variant="dark" size={30} />

          <div className="auth-panel-head">
            {eyebrow && <span className="eyebrow auth-eyebrow">{eyebrow}</span>}
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>

          {children}

          {footer && <div className="auth-panel-footer">{footer}</div>}
        </div>
      </div>

      <div className="auth-brand" aria-hidden="true">
        <div className="auth-brand-content">
          <span className="auth-brand-badge">
            <ShieldIcon /> Verified &amp; Scam-Free
          </span>
          <h2>Rent with confidence in Nairobi.</h2>
          <p>Every listing on Rental Hunt is physically verified before it ever reaches a tenant.</p>
        </div>
      </div>
    </div>
  );
}

function ShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" fill="currentColor" opacity="0.2" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
