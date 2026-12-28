import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import heroImage from "../assets/hero-skyline.jpg";
import "./AuthPage.css";

/**
 * Single entry point for both sign-in and sign-up: pick a role, enter a
 * phone or email, and continue to OTP. New numbers get an account created
 * automatically on verification; returning numbers just log in — that
 * distinction belongs on the backend (POST /api/auth/request-otp should
 * tell the frontend which case it is, e.g. to adjust the copy on /verify-otp).
 */
export default function AuthPage() {
  const { requestAccess } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("tenant");
  const [method, setMethod] = useState("phone");
  const [identifier, setIdentifier] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleContinue(e) {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError(`Enter your ${method === "email" ? "email" : "phone number"}.`);
      return;
    }
    setConfirming(true);
  }

  async function handleConfirmed() {
    setError(null);
    setSubmitting(true);
    try {
      await requestAccess({ identifier, method, role });
      navigate("/verify-otp");
    } catch (err) {
      setError(err.message);
      setConfirming(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-photo">
        <img src={heroImage} alt="Nairobi skyline at dusk" />
        <div className="auth-photo-scrim" />

        <div className="auth-photo-logo">
          <LogoMark /> Rental Hunt
        </div>

        <div className="auth-photo-copy">
          <h1>
            Secure your piece
            <br />
            of the city.
          </h1>
          <p>
            Verified listings, transparent pricing, and a seamless digital rental experience for the
            modern Kenyan professional.
          </p>
          <div className="auth-photo-badges">
            <span>
              <ShieldIcon /> Verified Properties
            </span>
            <span>
              <LockIcon /> Secure Escrow
            </span>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <h2>Welcome Back</h2>
          <p className="auth-form-subtitle">Choose your role to continue your journey.</p>

          <div className="auth-role-cards" role="radiogroup" aria-label="Continue as">
            <button
              type="button"
              role="radio"
              aria-checked={role === "tenant"}
              className={`auth-role-card ${role === "tenant" ? "is-active" : ""}`}
              onClick={() => setRole("tenant")}
            >
              <span className="auth-role-icon auth-role-icon-tenant">
                <PersonIcon />
              </span>
              I'm a Tenant
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={role === "owner"}
              className={`auth-role-card ${role === "owner" ? "is-active" : ""}`}
              onClick={() => setRole("owner")}
            >
              <span className="auth-role-icon auth-role-icon-owner">
                <HomeIcon />
              </span>
              I'm an Owner
            </button>
          </div>

          <div className="auth-method-tabs" role="tablist" aria-label="Contact method">
            <button
              role="tab"
              aria-selected={method === "phone"}
              className={method === "phone" ? "is-active" : ""}
              onClick={() => setMethod("phone")}
            >
              Phone
            </button>
            <button
              role="tab"
              aria-selected={method === "email"}
              className={method === "email" ? "is-active" : ""}
              onClick={() => setMethod("email")}
            >
              Email
            </button>
          </div>

          <form onSubmit={handleContinue}>
            {method === "phone" ? (
              <label className="auth-page-field">
                <span>Phone Number</span>
                <div className="auth-phone-input">
                  <span className="auth-phone-prefix">+254</span>
                  <input
                    type="tel"
                    placeholder="712 345 678"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              </label>
            ) : (
              <label className="auth-page-field">
                <span>Email Address</span>
                <input
                  type="email"
                  placeholder="you@email.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </label>
            )}

            {error && <p className="auth-page-error">{error}</p>}

            <button type="submit" className="btn btn-primary auth-page-submit" disabled={submitting}>
              {submitting ? "Sending code…" : "Continue"}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <div className="auth-social-row">
            <button type="button" className="auth-social-btn" onClick={() => console.log("Continue with Google")}>
              <GoogleGlyph /> Google
            </button>
            <button type="button" className="auth-social-btn" onClick={() => console.log("Continue with Facebook")}>
              <FacebookGlyph /> Facebook
            </button>
          </div>

          <div className="auth-page-footer">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/help">Help Center</Link>
          </div>
          <p className="auth-page-copyright">&copy; 2026 Rental Hunt. Secure Kenyan Rental Platform.</p>
        </div>
      </div>
                {confirming && (
            <div className="auth-confirm-backdrop" onClick={() => !submitting && setConfirming(false)}>
              <div className="auth-confirm" onClick={(e) => e.stopPropagation()}>
                <h3>Is this correct?</h3>
                <p className="auth-confirm-value">
                  {method === "phone" ? `+254 ${identifier.replace(/^0/, "")}` : identifier}
                </p>
                <p className="auth-confirm-note">
                  We'll send your code here. Check it carefully, a wrong {method === "phone" ? "number" : "address"} means
                  you won't get it.
                </p>
                {error && <p className="auth-page-error">{error}</p>}
                <button className="btn btn-primary auth-confirm-yes" onClick={handleConfirmed} disabled={submitting}>
                  {submitting ? "Sending…" : "Yes, send code"}
                </button>
                <button className="auth-confirm-change" onClick={() => setConfirming(false)} disabled={submitting}>
                  Change {method === "phone" ? "number" : "email"}
                </button>
              </div>
            </div>
          )}
    </div>
  );
}

function LogoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6" fill="#14532d" />
      <path d="M6 13.5L10 10l3 2.5L19 6" stroke="#2fe0c4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function PersonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="3.6" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4.5 20c1.5-4 5-5.5 7.5-5.5s6 1.5 7.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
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
function GoogleGlyph() {
  return (
    <span className="auth-social-glyph auth-social-glyph-google" aria-hidden="true">
      G
    </span>
  );
}
function FacebookGlyph() {
  return (
    <span className="auth-social-glyph auth-social-glyph-facebook" aria-hidden="true">
      f
    </span>
  );
}
