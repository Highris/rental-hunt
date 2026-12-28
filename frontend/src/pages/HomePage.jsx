import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Hero from "../components/Hero.jsx";
import Promise from "../components/Promise.jsx";
import FeaturedHomes from "../components/FeaturedHomes.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import TrustSection from "../components/TrustSection.jsx";
import CTASection from "../components/CTASection.jsx";
import Footer from "../components/Footer.jsx";
import "./HomePage.css";

export default function HomePage() {
  const navigate = useNavigate();

  // ---- Backend integration points ----
  // Replace these handlers with real API calls once the backend is ready;
  // routing is already wired to react-router.

  function handleSearch(filters) {
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, v]) => v)
    ).toString();
    navigate(`/search${params ? `?${params}` : ""}`);
  }

  function handleViewDetails(listingId) {
    navigate(`/property/${listingId}`);
  }

  function handleStartSearching() {
    navigate("/search");
  }

  function handleBrowseAll() {
    navigate("/search");
  }

  function handleListProperty() {
    navigate("/list-property");
  }

  return (
    <div className="app">
      <Navbar />
      <main>
        <Hero onSearch={handleSearch} />
        <Promise />
        <FeaturedHomes onViewDetails={handleViewDetails} />
        <HowItWorks onStartSearching={handleStartSearching} />
        <TrustSection />
        <CTASection onBrowseAll={handleBrowseAll} onListProperty={handleListProperty} />
      </main>
      <Footer />
    </div>
  );
}
