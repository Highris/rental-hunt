import { useNavigate } from "react-router-dom";
import AppHeader from "../components/search/AppHeader.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import "./AboutPage.css";

const VALUES = [
  {
    title: "Radical Transparency",
    body: "Every listing is physically inspected before it goes live — what you see is what you get, every time.",
    icon: <EyeIcon />,
  },
  {
    title: "No Middlemen",
    body: "Tenants deal directly with verified owners. No viewing fees, no broker mark-ups.",
    icon: <HandshakeIcon />,
  },
  {
    title: "Built for Kenya",
    body: "M-Pesa-native payments, local support, and a team that knows Nairobi's rental market from the inside.",
    icon: <PinIcon />,
  },
];

export default function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="about-page">
      <AppHeader activeLink="about" />

      <section className="about-hero">
        <div className="container about-hero-inner">
          <span className="eyebrow about-eyebrow">Our Story</span>
          <h1>Rebuilding trust in Nairobi's rental market.</h1>
          <p>
            Rental Hunt started with a simple frustration: too many renters in Nairobi were losing money
            to ghost listings and broker scams. We set out to build a platform where every home is
            physically verified before a single shilling changes hands.
          </p>
        </div>
      </section>

      <section className="about-values">
        <div className="container about-values-grid">
          {VALUES.map((v) => (
            <div className="about-value-card" key={v.title}>
              <div className="about-value-icon">{v.icon}</div>
              <h3>{v.title}</h3>
              <p>{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-stats">
        <div className="container about-stats-grid">
          <div>
            <strong>5,000+</strong>
            <span>Verified Homes</span>
          </div>
          <div>
            <strong>12,000+</strong>
            <span>Happy Tenants</span>
          </div>
          <div>
            <strong>0%</strong>
            <span>Scam Rate</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>Local Support</span>
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="container about-cta-inner">
          <h2>Ready to rent with confidence?</h2>
          <p>Join thousands of Kenyans who've found verified, scam-free homes on Rental Hunt.</p>
          <div className="about-cta-actions">
            <button className="btn btn-primary" onClick={() => navigate("/search")}>
              Browse Rentals
            </button>
            <button className="btn btn-outline" onClick={() => navigate("/list-property")}>
              List Your Property
            </button>
          </div>
        </div>
      </section>

      <MarketplaceFooter />
    </div>
  );
}

function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function HandshakeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M3 12l4-4 4 3 4-4 4 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 12v4l4 3 4-3 3 3 4-3.5V12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s7-6.3 7-11.5A7 7 0 105 9.5C5 14.7 12 21 12 21z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
