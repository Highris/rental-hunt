import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "./Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./Navbar.css";

const LINKS = [
  { label: "Home", href: "#top", internal: false },
  { label: "Search Rentals", href: "/search", internal: true },
  { label: "How It Works", href: "/how-it-works", internal: true },
  { label: "Contact", href: "#contact", internal: false },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, role } = useAuth();
  const navigate = useNavigate();

  function handleCtaClick() {
    setOpen(false);
    navigate(isAuthenticated ? `/dashboard/${role}` : "/login");
  }

  return (
    <header className="navbar" id="top">
      <div className="container navbar-inner">
        <Logo variant="light" size={30} />

        <nav className={`navbar-links ${open ? "is-open" : ""}`} aria-label="Primary">
          {LINKS.map((link) =>
            link.internal ? (
              <Link key={link.label} to={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ) : (
              <a key={link.label} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            )
          )}
          
        </nav>

        <div className="navbar-actions">
          <button className="btn btn-teal navbar-cta" onClick={handleCtaClick}>
            {isAuthenticated ? `Hi, ${user?.name?.split(" ")[0] || "there"}` : "Sign Up / Sign In"}
          </button>
          <button
            className="navbar-toggle"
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
