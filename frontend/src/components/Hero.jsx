import { useState } from "react";
import heroImage from "../assets/hero-skyline.jpg";
import "./Hero.css";

/**
 * Props (backend hooks):
 * - onSearch(filters): called on submit with { location, budget, propertyType }.
 *   Wire this to your listings API (e.g. GET /api/listings?location=&budget=&type=)
 *   or a router push to /listings?query=...
 */
export default function Hero({ onSearch = () => {} }) {
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [propertyType, setPropertyType] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch({ location, budget, propertyType });
  }

  return (
    <section className="hero">
      <div className="hero-media">
        <img src={heroImage} alt="Modern apartment towers under a clear Nairobi sky" />
        <div className="hero-scrim" />
      </div>

      <div className="container hero-content">
        <span className="eyebrow hero-eyebrow">
          <CheckShield /> Nairobi's Most Trusted Rental Platform
        </span>

        <h1 className="hero-title">
          Find Your Next Home in Nairobi,{" "}
          <span className="hero-title-accent">Verified &amp; Scam-Free.</span>
        </h1>

        <p className="hero-subtitle">
          Say goodbye to ghost listings. Every single property on Rental Hunt undergoes a mandatory
          physical verification so what you see is exactly what you get.
        </p>

        <form className="hero-search" onSubmit={handleSubmit}>
          <label className="hero-search-field">
            <span>Location</span>
            <input
              type="text"
              placeholder="Kilimani, Westlands..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </label>

          <div className="hero-search-divider" aria-hidden="true" />

          <label className="hero-search-field">
            <span>Budget Range</span>
            <input
              type="text"
              placeholder="KSh 30,000 - 80,000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </label>

          <div className="hero-search-divider" aria-hidden="true" />

          <label className="hero-search-field">
            <span>Property Type</span>
            <input
              type="text"
              placeholder="2 Bedroom Apartment"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn-primary hero-search-btn">
            <SearchIcon /> Search
          </button>
        </form>
      </div>
    </section>
  );
}

function CheckShield() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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
