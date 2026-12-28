import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../Logo.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import "./AppHeader.css";

const LINKS = [
  { key: "search", label: "Search Rentals", href: "/search" },
  { key: "how", label: "How It Works", href: "/how-it-works" },
  { key: "about", label: "About", href: "/about" },
];

/**
 * Shared top nav for logged-in / app screens (search results, listing
 * creation, dashboards) — lighter than the marketing <Navbar/> used on
 * the landing page. Reads auth state directly from AuthContext, so it
 * always reflects whether someone is actually signed in.
 *
 * Props:
 * - activeLink: "search" | "how" | "about" | "none" — which nav item to underline.
 * - showSearch / searchValue / onSearchChange / onSearchSubmit: inline search box (search page only).
 */
export default function AppHeader({
  activeLink = "search",
  showSearch = false,
  searchValue = "",
  onSearchChange = () => {},
  onSearchSubmit = () => {},
  searchPlaceholder = "Nairobi, Kenya",
}) {
  const { isAuthenticated, user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate("/");
  }

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Logo variant="dark" size={28} />

        <nav className={`app-nav ${open ? "is-open" : ""}`} aria-label="Primary">
          {LINKS.map((link) => (
            <Link
              key={link.key}
              to={link.href}
              className={activeLink === link.key ? "is-active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {showSearch && (
          <form
            className="app-header-search"
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchValue);
            }}
          >
            <SearchIcon />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </form>
        )}

        <div className="app-header-actions">
          {isAuthenticated ? (
            <>
              <Link to="/list-property" className="app-header-list-link">
                List Property
              </Link>
              <Link to={`/dashboard/${role}`} className="btn btn-primary app-header-dashboard">
                <GridIcon /> Dashboard
              </Link>
              <div className="app-header-menu" ref={menuRef}>
                <button
                  className="app-header-avatar"
                  aria-label={`${user?.name || "Account"} menu`}
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" />
                  ) : (
                    <span>{user?.name?.[0]?.toUpperCase() || "?"}</span>
                  )}
                </button>
                {menuOpen && (
                  <div className="app-header-dropdown" role="menu">
                    <Link to={`/dashboard/${role}`} role="menuitem" onClick={() => setMenuOpen(false)}>
                      Dashboard
                    </Link>
                    {role === "owner" && (
                      <Link to="/dashboard/owner" role="menuitem" onClick={() => setMenuOpen(false)}>
                        My Listings
                      </Link>
                    )}
                    <Link to={`/dashboard/${role}`} role="menuitem" onClick={() => setMenuOpen(false)}>
                      Messages
                    </Link>
                    <Link to={`/dashboard/${role}`} role="menuitem" onClick={() => setMenuOpen(false)}>
                      Profile
                    </Link>
                    <button role="menuitem" className="app-header-logout" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="app-header-list-link">
                Log In
              </Link>
              <Link to="/login" className="btn btn-primary app-header-dashboard">
                Sign Up
              </Link>
            </>
          )}
          <button
            className="app-header-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" fill="currentColor" />
    </svg>
  );
}
