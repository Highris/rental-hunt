import "./Promise.css";

const FEATURES = [
  {
    tint: "green",
    title: "Verified Listings",
    body: "Our agents physically visit every house to confirm amenities and availability.",
    icon: <ShieldIcon />,
  },
  {
    tint: "amber",
    title: "Zero Middlemen Fees",
    body: "Deal directly with verified owners or property managers, no paying \"viewing fees.\"",
    icon: <HandshakeIcon />,
  },
  {
    tint: "blue",
    title: "Transparent Chats",
    body: "Direct in-app communication. Record of all conversations for tenant protection.",
    icon: <ChatIcon />,
  },
  {
    tint: "green-dark",
    title: "Secure M-Pesa",
    body: "Integrated M-Pesa payments with automated receipts and payment history tracking.",
    icon: <LockIcon />,
  },
];

export default function Promise() {
  return (
    <section className="promise">
      <div className="container">
        <div className="promise-head">
          <h2>The Rental Hunt Promise</h2>
          <p>We're rebuilding trust in Kenya's real estate market through radical transparency and physical accountability.</p>
        </div>

        <div className="promise-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="promise-card">
              <div className={`promise-icon promise-icon-${f.tint}`}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function HandshakeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M3 12l4-4 4 3 4-4 4 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 12v4l4 3 4-3 3 3 4-3.5V12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M4 5h16v11H8l-4 4V5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
