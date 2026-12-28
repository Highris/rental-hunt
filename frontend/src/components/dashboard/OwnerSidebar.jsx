import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "./OwnerSidebar.css";

const MANAGEMENT_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: <GridIcon /> },
  { key: "inquiries", label: "Inquiries", icon: <MailIcon />, badgeKey: "inquiries" },
  { key: "bookings", label: "Bookings", icon: <CalendarIcon /> },
  { key: "payments", label: "Payments", icon: <WalletIcon /> },
];

/**
 * Left sidebar for the owner dashboard. `badges` lets the parent pass live
 * counts (e.g. { inquiries: 4 }) once GET /api/owner/inquiries exists.
 */
export default function OwnerSidebar({ active, onNavigate, badges = {} }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <aside className="owner-sidebar">
      <div className="owner-sidebar-section">
        <span className="owner-sidebar-heading">Management</span>
        {MANAGEMENT_ITEMS.map((item) => (
          <button
            key={item.key}
            className={active === item.key ? "is-active" : ""}
            onClick={() => onNavigate(item.key)}
          >
            {item.icon}
            {item.label}
            {item.badgeKey && badges[item.badgeKey] > 0 && (
              <span className="owner-sidebar-badge">{badges[item.badgeKey]}</span>
            )}
          </button>
        ))}
      </div>

      <div className="owner-sidebar-section owner-sidebar-account">
        <span className="owner-sidebar-heading">Account</span>
        <button className={active === "profile" ? "is-active" : ""} onClick={() => onNavigate("profile")}>
          <UserIcon /> Profile
        </button>
        <button className="owner-sidebar-logout" onClick={handleLogout}>
          <LogoutIcon /> Logout
        </button>
      </div>
    </aside>
  );
}

function GridIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function WalletIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M16 13h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M3 9h18" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.5 20c1.5-4 5-5.5 7.5-5.5s6 1.5 7.5 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
