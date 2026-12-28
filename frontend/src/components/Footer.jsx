import Logo from "./Logo.jsx";
import "./Footer.css";

const COLUMNS = [
  {
    title: "Platform",
    links: ["Search", "Listings", "How It Works", "Blog"],
  },
  {
    title: "Company",
    links: ["About", "Careers", "Contact"],
  },
  {
    title: "Support",
    links: ["Privacy Policy", "Terms of Service", "Help Center"],
  },
];

/**
 * Props (backend hooks):
 * - onSubscribe(email): wire to a newsletter provider (Mailchimp, Resend, etc.)
 *   if a signup field is added later.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="contact">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo variant="dark" size={28} />
          <p>Nairobi's premier verified rental marketplace. We eliminate scams and middleman fees through mandatory physical inspections.</p>
          <div className="footer-social" aria-label="Social links">
            <a href="#top" aria-label="Facebook"><FacebookIcon /></a>
            <a href="#top" aria-label="Instagram"><InstagramIcon /></a>
            <a href="#top" aria-label="X (Twitter)"><XIcon /></a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title} className="footer-col">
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

      <div className="container footer-bottom">
        <span>&copy; {year} Rental Hunt. Kenya's Rental Platform.</span>
        <span className="footer-secure">
          <LockIcon /> SSL Encrypted Checkout
        </span>
      </div>
    </footer>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H9v3h2v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z" fill="currentColor" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 4l16 16M20 4L4 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
