import "./HowItWorks.css";

const STEPS = [
  {
    title: "Search with Confidence",
    body: "Filter by location, budget, and exact amenities. Every listing you see is currently available and physically verified.",
  },
  {
    title: "Instant Direct Chat",
    body: "Connect directly with the landlord or verified property manager through our secure platform. No broker fees.",
  },
  {
    title: "Pay Securely via M-Pesa",
    body: "Book and pay your first month's rent from the app. Funds are held securely until you move in.",
  },
];

/**
 * Props (backend hooks):
 * - onStartSearching(): called on the CTA button — scroll to the
 *   search bar, or route to a dedicated /search page.
 */
export default function HowItWorks({ onStartSearching = () => {} }) {
  return (
    <section className="how" id="how-it-works">
      <div className="container how-inner">
        <div className="how-copy">
          <h2>How It Works for Tenants</h2>

          <ol className="how-steps">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className="how-step-num">{i + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <button className="btn btn-primary" onClick={onStartSearching}>
            Start Searching Now
          </button>
        </div>

        <div className="how-visual" aria-hidden="true">
          <div className="how-visual-card">
            <div className="how-visual-avatar" />
            <div className="how-visual-lines">
              <span />
              <span style={{ width: "70%" }} />
            </div>
            <div className="how-visual-chatline">
              <CheckShieldIcon /> Listing verified in person
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CheckShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" fill="currentColor" opacity="0.2" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
