import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

import HomePage from "./pages/HomePage.jsx";
import SearchRentalsPage from "./pages/SearchRentalsPage.jsx";
import PropertyDetailsPage from "./pages/PropertyDetailsPage.jsx";
import ListPropertyPage from "./pages/ListPropertyPage.jsx";
import HowItWorksPage from "./pages/HowItWorksPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import VerifyOtpPage from "./pages/VerifyOtpPage.jsx";
import OwnerDashboardPage from "./pages/OwnerDashboardPage.jsx";
import TenantDashboardPage from "./pages/TenantDashboardPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";
import { FavoritesProvider } from "./context/FavoritesContext.jsx";

/**
 * Full route map. Everything under /dashboard/* is gated by
 * <ProtectedRoute> — signed-out visitors get bounced to /login, and a
 * signed-in tenant hitting /dashboard/owner (or vice versa) gets bounced
 * to their own dashboard instead of seeing a 403.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchRentalsPage />} />
          <Route path="/property/:id" element={<PropertyDetailsPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<AboutPage />} />

          <Route path="/login" element={<AuthPage />} />
          <Route path="/verify-otp" element={<VerifyOtpPage />} />

          <Route
            path="/list-property"
            element={
              <ProtectedRoute role="owner"> 
                <ListPropertyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/owner"
            element={
              <ProtectedRoute role="owner">
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/tenant"
            element={
              <ProtectedRoute role="tenant">
                <TenantDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Linked from the UI but not yet designed */}
          <Route path="/forgot-password" element={<PlaceholderPage title="Forgot Password" />} />
          <Route path="/privacy" element={<PlaceholderPage title="Privacy Policy" />} />
          <Route path="/terms" element={<PlaceholderPage title="Terms of Service" />} />
          <Route path="/help" element={<PlaceholderPage title="Help Center" />} />

          <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
        </Routes>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
