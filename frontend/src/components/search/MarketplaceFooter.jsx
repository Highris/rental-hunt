import "./MarketplaceFooter.css";

const COLUMNS = [
  {
    title: "Marketplace",
    links: ["Search Rentals", "List a Property", "Verify My Listing"],
  },
  {
    title: "Company",
    links: ["About Us", "Contact Support", "Careers"],
  },
  {
    title: "Legal",
    links: ["Privacy Policy", "Terms of Service", "Tenant Rights"],
  },
];

export default function MarketplaceFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mp-footer">
      <div className="container mp-footer-inner">
        <div className="mp-footer-brand">
          <h3>Rental Hunt</h3>
          <p>Securing the future of Kenyan housing through transparency, verification, and seamless digital leasing.</p>
          <div className="mp-footer-social">
            <a href="#top" aria-label="Website"><GlobeIcon /></a>
            <a href="#top" aria-label="Email"><MailIcon /></a>
            <a href="#top" aria-label="Share"><ShareIcon /></a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title} className="mp-footer-col">
            <h4>{col.title}</h4>
            <ul>
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#top">{link}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mp-footer-bottom">
        © {year} Rental Hunt. Secure Kenyan Rental Platform. All Rights Reserved.
      </div>
    </footer>
  );
}

function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.8 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.8-3.8-9S9.5 5.6 12 3z" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 6.5l8 6.5 8-6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="18" cy="5" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="6" cy="12" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="18" cy="19" r="2.4" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.2 10.8L15.8 6.2M8.2 13.2l7.6 4.6" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
