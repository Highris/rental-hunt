import "./CTASection.css";

/**
 * Props (backend hooks):
 * - onBrowseAll(): route to the full listings page.
 * - onListProperty(): route to the landlord onboarding / listing-creation flow.
 */
export default function CTASection({ onBrowseAll = () => {}, onListProperty = () => {} }) {
  return (
    <section className="cta">
      <div className="container cta-inner">
        <h2>Ready to find your scam-free home?</h2>
        <p>Join thousands of Kenyans who have skipped the brokers and found their dream rentals directly on Rental Hunt.</p>
        <div className="cta-actions">
          <button className="btn btn-primary" onClick={onBrowseAll}>
            Browse All Rentals
          </button>
          <button className="btn btn-outline" onClick={onListProperty}>
            List Your Property
          </button>
        </div>
      </div>
    </section>
  );
}
