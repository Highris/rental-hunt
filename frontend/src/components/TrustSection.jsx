import "./TrustSection.css";

const STATS = [
  { value: "5k+", label: "Verified Homes" },
  { value: "12k+", label: "Happy Tenants" },
  { value: "0%", label: "Scam Rate" },
  { value: "24/7", label: "Support" },
];

/**
 * Props (backend hooks):
 * - stats: pass live counts from GET /api/stats to replace the STATS
 *   placeholders (verified homes, tenants, etc).
 * - testimonial: { quote, name, role } — swap in a real review record.
 */
export default function TrustSection({ stats = STATS, testimonial }) {
  const quote =
    testimonial?.quote ||
    "Rental Hunt changed how we find homes in Nairobi. The mandatory physical verification gave me peace of mind that I needed before paying any deposit.";
  const name = testimonial?.name || "David Mwangi";
  const role = testimonial?.role || "Software Engineer, Safaricom";

  return (
    <section className="trust">
      <div className="container trust-card">
        <div className="trust-copy">
          <span className="eyebrow trust-eyebrow">
            <CheckShieldIcon /> Verified by RentVerifiedKE
          </span>
          <p className="trust-quote">&ldquo;{quote}&rdquo;</p>
          <div className="trust-person">
            <div className="trust-avatar" aria-hidden="true" />
            <div>
              <strong>{name}</strong>
              <span>{role}</span>
            </div>
          </div>
        </div>

        <div className="trust-stats">
          {stats.map((s) => (
            <div key={s.label} className="trust-stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CheckShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" fill="currentColor" opacity="0.18" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
