import { useState } from "react";
import "./FilterSidebar.css";

const NEIGHBORHOODS = ["Westlands", "Kilimani", "Karen", "Lavington"];
const MORE_NEIGHBORHOODS = ["Runda", "Kileleshwa", "Langata", "Muthaiga"];
const BEDROOM_OPTIONS = ["Any", "1", "2", "3+"];
const AMENITIES = [
  { key: "wifi", label: "High-speed WiFi", icon: <WifiIcon /> },
  { key: "parking", label: "Secure Parking", icon: <ParkingIcon /> },
  { key: "security", label: "24/7 Security", icon: <ShieldIcon /> },
  { key: "borehole", label: "Borehole Water", icon: <DropIcon /> },
];

/**
 * Controlled filter sidebar for the search results page.
 *
 * Props (backend hooks):
 * - filters: {
 *     neighborhoods: string[], priceMin: number, priceMax: number,
 *     bedrooms: "Any"|"1"|"2"|"3+", amenities: Record<string, boolean>
 *   }
 * - onChange(nextFilters): fired on every control change — keep the
 *   filters object in the parent / a URL query string / your data layer.
 * - onApply(filters): fired when "Apply Filters" is clicked — this is the
 *   moment to call GET /api/listings?...filters.
 * - onReset(): fired on "Reset".
 */
export default function FilterSidebar({
  filters = {
    neighborhoods: ["Westlands"],
    priceMin: 40000,
    priceMax: 150000,
    bedrooms: "1",
    amenities: { wifi: false, parking: true, security: true, borehole: false },
  },
  onChange = () => {},
  onApply = () => {},
  onReset = () => {},
}) {
  const [showMore, setShowMore] = useState(false);

  function toggleNeighborhood(name) {
    const has = filters.neighborhoods.includes(name);
    const next = has
      ? filters.neighborhoods.filter((n) => n !== name)
      : [...filters.neighborhoods, name];
    onChange({ ...filters, neighborhoods: next });
  }

  function setBedrooms(value) {
    onChange({ ...filters, bedrooms: value });
  }

  function toggleAmenity(key) {
    onChange({
      ...filters,
      amenities: { ...filters.amenities, [key]: !filters.amenities[key] },
    });
  }

  function setPriceMax(value) {
    onChange({ ...filters, priceMax: Number(value) });
  }

  const visibleNeighborhoods = showMore
    ? [...NEIGHBORHOODS, ...MORE_NEIGHBORHOODS]
    : NEIGHBORHOODS;

  return (
    <aside className="filters" aria-label="Search filters">
      <div className="filters-head">
        <h2>Filters</h2>
        <button type="button" className="filters-reset" onClick={onReset}>
          Reset
        </button>
      </div>

      <fieldset className="filters-group">
        <legend>Neighborhood</legend>
        {visibleNeighborhoods.map((name) => (
          <label key={name} className="filters-check">
            <input
              type="checkbox"
              checked={filters.neighborhoods.includes(name)}
              onChange={() => toggleNeighborhood(name)}
            />
            <span className="filters-check-box" aria-hidden="true">
              <CheckIcon />
            </span>
            {name}
          </label>
        ))}
        <button type="button" className="filters-more" onClick={() => setShowMore((v) => !v)}>
          {showMore ? "- Show Less" : "+ See More"}
        </button>
      </fieldset>

      <div className="filters-group">
        <div className="filters-price-head">
          <span className="filters-label">Price Range (KES)</span>
          <span className="filters-price-value">
            {formatK(filters.priceMin)} - {formatK(filters.priceMax)}
          </span>
        </div>
        <input
          type="range"
          min={20000}
          max={500000}
          step={5000}
          value={filters.priceMax}
          onChange={(e) => setPriceMax(e.target.value)}
          className="filters-slider"
          aria-label="Maximum price"
        />
        <div className="filters-price-ends">
          <span>20k</span>
          <span>500k+</span>
        </div>
      </div>

      <div className="filters-group">
        <span className="filters-label">Bedrooms</span>
        <div className="filters-bedroom-group">
          {BEDROOM_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt}
              className={`filters-bedroom-btn ${filters.bedrooms === opt ? "is-active" : ""}`}
              onClick={() => setBedrooms(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <fieldset className="filters-group">
        <legend>Amenities</legend>
        {AMENITIES.map((item) => (
          <label key={item.key} className="filters-amenity">
            <span className="filters-amenity-icon">{item.icon}</span>
            {item.label}
            <input
              type="checkbox"
              checked={!!filters.amenities[item.key]}
              onChange={() => toggleAmenity(item.key)}
            />
            <span className="filters-check-box filters-check-box-end" aria-hidden="true">
              <CheckIcon />
            </span>
          </label>
        ))}
      </fieldset>

      <button type="button" className="btn btn-primary filters-apply" onClick={() => onApply(filters)}>
        Apply Filters
      </button>
    </aside>
  );
}

function formatK(n) {
  return n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);
}

function CheckIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
      <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function WifiIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M2 8.5a16 16 0 0120 0M5.5 12a11 11 0 0113 0M9 15.5a6 6 0 016 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="19" r="1.4" fill="currentColor" />
    </svg>
  );
}
function ParkingIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="3" width="16" height="18" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9.5 16V8h3.2a2.6 2.6 0 010 5.2H9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5l-8-3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function DropIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 3s6.5 7.2 6.5 11.7A6.5 6.5 0 015.5 14.7C5.5 10.2 12 3 12 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
