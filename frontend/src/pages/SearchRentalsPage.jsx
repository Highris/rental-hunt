/*import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppHeader from "../components/search/AppHeader.jsx";
import FilterSidebar from "../components/search/FilterSidebar.jsx";
import PropertyCard from "../components/search/PropertyCard.jsx";
import Pagination from "../components/search/Pagination.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import { getListings } from "../data/mockListings.js";
import "./SearchRentalsPage.css";

const FALLBACK_LISTINGS = getListings();

const DEFAULT_FILTERS = {
  neighborhoods: ["Westlands"],
  priceMin: 40000,
  priceMax: 150000,
  bedrooms: "1",
  amenities: { wifi: false, parking: true, security: true, borehole: false },
};

/**
 * Search results page — wires FilterSidebar + PropertyCard grid + Pagination
 * together. Swap the fetch-shaped pieces below for real calls:
 *
 * - `listings`, `totalCount`, `totalPages`: replace with the response from
 *   GET /api/listings?...filters&page=
 * - `favorites`: replace with the signed-in user's saved-listings set,
 *   e.g. from GET /api/favorites, and PATCH /api/favorites/:id on toggle.
 * - `handleSearchSubmit` / header `user`: wire to your router + auth state.
 */
/*export default function SearchRentalsPage({
  listings = FALLBACK_LISTINGS,
  totalCount = 128,
  currentPage: initialPage = 1,
  totalPages = 12,
  loading = false,
  error = null,
  onApplyFilters = () => {},
  onPageChange = () => {},
  onViewDetails,
}) {
  const navigate = useNavigate();
  const handleViewDetails = onViewDetails || ((id) => navigate(`/property/${id}`));
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchValue, setSearchValue] = useState("Nairobi, Kenya");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [favorites, setFavorites] = useState(new Set());
  const [view, setView] = useState("grid"); // "grid" | "map"

  const neighborhoodSummary = useMemo(
    () => filters.neighborhoods.join(" & ") || "Nairobi",
    [filters.neighborhoods]
  );

  function toggleFavorite(id) {
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handlePageChange(page) {
    setCurrentPage(page);
    onPageChange(page);
  }

  return (
    <div className="search-page">
      <AppHeader
        activeLink="search"
        showSearch
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onSearchSubmit={(q) => console.log("Search submit:", q)}
        user={{ name: "Amina K.", avatarUrl: "" }}
      />

      <div className="search-body">
        <FilterSidebar
          filters={filters}
          onChange={setFilters}
          onApply={onApplyFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />

        <main className="search-results">
          <div className="search-results-head">
            <div>
              <h1>Found {totalCount} Properties</h1>
              <p>
                Verified rentals in <strong>{neighborhoodSummary}</strong>
              </p>
            </div>

            <div className="search-view-toggle" role="tablist" aria-label="Results view">
              <button
                role="tab"
                aria-selected={view === "grid"}
                className={view === "grid" ? "is-active" : ""}
                onClick={() => setView("grid")}
              >
                <GridIcon /> Grid
              </button>
              <button
                role="tab"
                aria-selected={view === "map"}
                className={view === "map" ? "is-active" : ""}
                onClick={() => setView("map")}
              >
                <MapIcon /> Map
              </button>
            </div>
          </div>

          {error && <p className="search-error">Couldn't load listings: {error}</p>}

          {view === "grid" ? (
            <div className="search-grid">
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="search-skeleton" />)
                : listings.map((listing) => (
                    <PropertyCard
                      key={listing.id}
                      listing={listing}
                      isFavorited={favorites.has(listing.id)}
                      onToggleFavorite={toggleFavorite}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
            </div>
          ) : (
            <div className="search-map-placeholder">
              <MapIcon />
              <p>Map view — plug in Google Maps or Mapbox here, pinning each result's coordinates.</p>
            </div>
          )}

          {view === "grid" && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </main>
      </div>

      <MarketplaceFooter />
    </div>
  );
}

function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function MapIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M9 3L3 6v15l6-3 6 3 6-3V3l-6 3-6-3z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 3v15M15 6v15" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
*/

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppHeader from "../components/search/AppHeader.jsx";
import FilterSidebar from "../components/search/FilterSidebar.jsx";
import PropertyCard from "../components/search/PropertyCard.jsx";
import Pagination from "../components/search/Pagination.jsx";
import MarketplaceFooter from "../components/search/MarketplaceFooter.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useProperties } from "../hooks/useProperties.js";
import "./SearchRentalsPage.css";

const DEFAULT_FILTERS = {
  neighborhoods: ["Westlands"],
  priceMin: 40000,
  priceMax: 150000,
  bedrooms: "1",
  amenities: { wifi: false, parking: true, security: true, borehole: false },
};

function toBedroomsParam(bedrooms) {
  if (!bedrooms || bedrooms === "Any") return undefined;
  if (bedrooms === "3+") return 3;
  return Number(bedrooms);
}

/**
 * Search results page — now backed by real data via useProperties().
 * `onViewDetails` can still be overridden by a parent; otherwise it
 * navigates to /property/:id directly.
 */
export default function SearchRentalsPage({ onViewDetails }) {
  const navigate = useNavigate();
  const handleViewDetails = onViewDetails || ((id) => navigate(`/property/${id}`));
  const { isFavorited, toggleFavorite } = useFavorites();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [searchValue, setSearchValue] = useState("Nairobi, Kenya");
  const [currentPage, setCurrentPage] = useState(1);
  const [view, setView] = useState("grid"); // "grid" | "map"

  const queryParams = useMemo(
    () => ({
      neighborhood: appliedFilters.neighborhoods.join(","),
      priceMin: appliedFilters.priceMin,
      priceMax: appliedFilters.priceMax,
      bedrooms: toBedroomsParam(appliedFilters.bedrooms),
      page: currentPage,
    }),
    [appliedFilters, currentPage]
  );

  const { listings, totalCount, totalPages, loading, error } = useProperties(queryParams);

  const neighborhoodSummary = useMemo(
    () => appliedFilters.neighborhoods.join(" & ") || "Nairobi",
    [appliedFilters.neighborhoods]
  );

  function handleApplyFilters() {
    setCurrentPage(1);
    setAppliedFilters(filters);
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }

  return (
    <div className="search-page">
      <AppHeader
        activeLink="search"
        showSearch
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onSearchSubmit={(q) => console.log("Search submit:", q)}
        user={{ name: "Amina K.", avatarUrl: "" }}
      />

      <div className="search-body">
        <FilterSidebar
          filters={filters}
          onChange={setFilters}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        />

        <main className="search-results">
          <div className="search-results-head">
            <div>
              <h1>{loading ? "Searching…" : `Found ${totalCount} Properties`}</h1>
              <p>
                Verified rentals in <strong>{neighborhoodSummary}</strong>
              </p>
            </div>

            <div className="search-view-toggle" role="tablist" aria-label="Results view">
              <button
                role="tab"
                aria-selected={view === "grid"}
                className={view === "grid" ? "is-active" : ""}
                onClick={() => setView("grid")}
              >
                <GridIcon /> Grid
              </button>
              <button
                role="tab"
                aria-selected={view === "map"}
                className={view === "map" ? "is-active" : ""}
                onClick={() => setView("map")}
              >
                <MapIcon /> Map
              </button>
            </div>
          </div>

          {error && <p className="search-error">Couldn't load listings: {error}</p>}

          {view === "grid" ? (
            <div className="search-grid">
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="search-skeleton" />)
                : listings.map((listing) => (
                    <PropertyCard
                      key={listing.id}
                      listing={listing}
                      isFavorited={isFavorited(listing.id)}
                      onToggleFavorite={toggleFavorite}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
            </div>
          ) : (
            <div className="search-map-placeholder">
              <MapIcon />
              <p>Map view — plug in Google Maps or Mapbox here, pinning each result's coordinates.</p>
            </div>
          )}

          {!loading && !error && listings.length === 0 && (
            <p className="search-empty">No properties match these filters yet. Try widening your search.</p>
          )}

          {view === "grid" && !loading && listings.length > 0 && (
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          )}
        </main>
      </div>

      <MarketplaceFooter />
    </div>
  );
}

function GridIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function MapIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path d="M9 3L3 6v15l6-3 6 3 6-3V3l-6 3-6-3z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 3v15M15 6v15" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}