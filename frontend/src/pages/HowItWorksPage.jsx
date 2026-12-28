import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import "./HowItWorksPage.css";

const TENANT_STEPS = [
  {
    title: "Search & Filter",
    body: "Browse thousands of verified rentals with specific filters like borehole, parking, and gym.",
    icon: <SearchIcon />,
  },
  {
    title: "Virtual or In-Person",
    body: "Book a viewing slot directly via our dashboard. Choose a guided virtual tour or physical visit.",
    icon: <CameraIcon />,
  },
  {
    title: "Instant Digital Lease",
    body: "Sign legal-binding tenancy agreements digitally within minutes. No more bulky paperwork.",
    icon: <DocIcon />,
  },
  {
    title: "Secure Payment",
    body: "Pay your deposit and first month through our secure platform and get your keys immediately.",
    icon: <WalletIcon />,
  },
];

const LANDLORD_FEATURES = [
  {
    title: "List & Showcase",
    body: "Upload photos and specify amenities. Our AI enhances images for better engagement.",
    icon: <ImageIcon />,
  },
  {
    title: "Vetted Applicants",
    body: "We run background checks and verify income stability for every tenant application.",
    icon: <UserCheckIcon />,
  },
  {
    title: "Automated Collections",
    body: "Rent is collected automatically and deposited directly into your bank account.",
    icon: <CoinsIcon />,
  },
];

export default function HowItWorksPage() {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  function goToListProperty() {
    navigate(isAuthenticated ? "/list-property" : "/login");
  }

  return (
    <div className="hiw-page">
      <AppHeader activeLink="how" />

      <section className="hiw-hero">
        <div className="container hiw-hero-inner">
          <span className="eyebrow hiw-eyebrow">Transforming Nairobi Real Estate</span>
          <h1>
            Your journey to a perfect home, <span className="hiw-accent">simplified.</span>
          </h1>
          <p>
            Whether you're hunting for your next apartment or listing a luxury villa, Rental Hunt
            provides a secure, transparent, and efficient ecosystem for everyone.
          </p>
          <div className="hiw-hero-actions">
            <button className="btn btn-primary" onClick={() => navigate("/search")}>
              <PersonIcon /> For Tenants
            </button>
            <button className="btn btn-outline" onClick={goToListProperty}>
              <HomeIcon /> For Property Owners
            </button>
          </div>
        </div>
      </section>

      <section className="hiw-stats">
        <div className="container hiw-stats-inner">
          <div>
            <ShieldIcon />
            <strong>100% Verified</strong>
            <span>No ghost listings or fake agents.</span>
          </div>
          <div>
            <LockIcon />
            <strong>Secure Payments</strong>
            <span>Escrow protected transactions.</span>
          </div>
          <div>
            <HeadsetIcon />
            <strong>24/7 Support</strong>
            <span>Dedicated local help desk.</span>
          </div>
        </div>
      </section>

      <section className="hiw-steps-section">
        <div className="container">
          <div className="hiw-section-head">
            <span className="hiw-kicker">The Tenant Experience</span>
            <h2>Find your new home in 4 steps</h2>
          </div>

          <div className="hiw-steps-grid">
            {TENANT_STEPS.map((step, i) => (
              <div className="hiw-step-card" key={step.title}>
                <div className="hiw-step-number">
                  {i + 1}
                  <span className="hiw-step-badge">{step.icon}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>

          <div className="hiw-steps-cta">
            <button className="btn btn-primary" onClick={() => navigate("/search")}>
              Start Hunting Today
            </button>
          </div>
        </div>
      </section>

      <section className="hiw-landlord-section">
        <div className="container hiw-landlord-inner">
          <div className="hiw-landlord-copy">
            <span className="hiw-kicker hiw-kicker-amber">For Landlords &amp; Agents</span>
            <h2>Maximize your rental yield with zero hassle.</h2>
            <p>
              Our property management toolset gives you full control over listings, tenant screening,
              and automated rent collection.
            </p>

            <ul className="hiw-feature-list">
              {LANDLORD_FEATURES.map((f) => (
                <li key={f.title}>
                  <span>{f.icon}</span>
                  <div>
                    <h4>{f.title}</h4>
                    <p>{f.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <button className="btn btn-outline" onClick={goToListProperty}>
              List Your Property
            </button>
          </div>

          <div className="hiw-landlord-visual" aria-hidden="true">
            <img
              className="hiw-visual-photo"
              src="https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=700&q=70"
              alt=""
            />
            <div className="hiw-visual-chart">
              <MiniChart />
            </div>
            <div className="hiw-visual-stat">
              <strong>98%</strong>
              <span>Occupancy Rate</span>
            </div>
          </div>
        </div>
      </section>

      <section className="hiw-cta">
        <div className="container hiw-cta-inner">
          <h2>Ready to find your next space?</h2>
          <p>Join thousands of Kenyans who trust Rental Hunt for their property needs. Secure, verified, and hassle-free.</p>
          <div className="hiw-cta-actions">
            <button className="btn hiw-cta-primary" onClick={() => navigate("/login")}>
              Get Started Now
            </button>
            <button className="btn hiw-cta-outline" onClick={() => console.log("Talk to sales")}>
              Talk to Sales
            </button>
          </div>
        </div>
      </section>

      <MarketplaceFooter />
    </div>
  );
}

function MiniChart() {
  return (
    <svg viewBox="0 0 160 90" width="100%" height="100%">
      <rect width="160" height="90" rx="10" fill="#0d1830" />
      <rect x="14" y="50" width="14" height="26" rx="3" fill="#2fe0c4" opacity="0.85" />
      <rect x="36" y="36" width="14" height="40" rx="3" fill="#2fe0c4" opacity="0.6" />
      <rect x="58" y="44" width="14" height="32" rx="3" fill="#2fe0c4" opacity="0.85" />
      <rect x="80" y="24" width="14" height="52" rx="3" fill="#2fe0c4" />
      <rect x="102" y="34" width="14" height="42" rx="3" fill="#2fe0c4" opacity="0.7" />
      <rect x="124" y="18" width="14" height="58" rx="3" fill="#2fe0c4" />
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
function CameraIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="13.5" r="3.2" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function DocIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M6 3h9l5 5v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function WalletIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M16 13h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 9h18" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function ImageIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="9" cy="10" r="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M21 16l-5.5-5-9.5 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function UserCheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <circle cx="10" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 20c1.3-3.6 4.6-5 6.5-5s5.2 1.4 6.5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16 11l2 2 3.5-3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CoinsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <ellipse cx="9" cy="7" rx="6" ry="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 7v10c0 1.7 2.7 3 6 3s6-1.3 6-3V7" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15 9.5c2.9.3 5 1.5 5 3s-2.1 2.7-5 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function PersonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4.5 20c1.5-4 5-5.5 7.5-5.5s6 1.5 7.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 11l8-7 8 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9a1 1 0 001 1h10a1 1 0 001-1v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function HeadsetIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4 13v-1a8 8 0 0116 0v1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="3" y="13" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="17" y="13" width="4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
