/*import { createContext, useContext, useState, useCallback, useEffect } from "react";

const FavoritesContext = createContext(null);
const STORAGE_KEY = "rental-hunt-favorites";

/**
 * Shared favorites state so Search, Property Details, and the Tenant
 * Dashboard all read/write the same set instead of each holding its own
 * local copy. Persisted to localStorage for now (not scoped per logged-in
 * user — fine for a single-user demo, but note that anyone sharing this
 * browser shares this favorites list until this is backed by a real API).
 *
 * To wire up a real backend:
 * - On mount, replace the localStorage read with GET /api/favorites and
 *   populate favoriteIds from the response.
 * - In toggleFavorite, call POST /api/favorites (to add) or
 *   DELETE /api/favorites/:propertyId (to remove) alongside the local
 *   state update — keep the local update so the UI feels instant, and
 *   roll it back if the request fails.
 */
/*export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...favoriteIds]));
  }, [favoriteIds]);

  const isFavorited = useCallback((id) => favoriteIds.has(id), [favoriteIds]);

  const toggleFavorite = useCallback((id) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const value = { favoriteIds, isFavorited, toggleFavorite };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within a <FavoritesProvider>");
  return ctx;
}*/



import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "./AuthContext.jsx";

const FavoritesContext = createContext(null);

/**
 * Saved homes for the logged-in user, stored in the database.
 * - favoriteIds: a Set of ids, for quick "is this saved?" checks (heart icons)
 * - favorites: the full property objects, for the dashboard's Saved list
 * Logged-out users who tap a heart are sent to the login page.
 */
export function FavoritesProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    if (!isAuthenticated) {
      setFavorites([]);
      setFavoriteIds(new Set());
      return;
    }
    setLoading(true);
    api
      .get("/favorites", token)
      .then(({ favorites }) => {
        setFavorites(favorites);
        setFavoriteIds(new Set(favorites.map((p) => p.id)));
      })
      .catch((err) => console.error("Couldn't load favorites:", err.message))
      .finally(() => setLoading(false));
  }, [token, isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  const isFavorited = useCallback((id) => favoriteIds.has(id), [favoriteIds]);

  const toggleFavorite = useCallback(
    async (id) => {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }

      const wasSaved = favoriteIds.has(id);

      // Update the heart right away so it feels instant.
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        wasSaved ? next.delete(id) : next.add(id);
        return next;
      });
      if (wasSaved) setFavorites((prev) => prev.filter((p) => p.id !== id));

      try {
        if (wasSaved) {
          await api.delete(`/favorites/${id}`, token);
        } else {
          await api.post("/favorites", { propertyId: id }, token);
          load(); // pull the full property so it shows on the dashboard
        }
      } catch (err) {
        console.error("Couldn't update favorite:", err.message);
        load(); // put things back the way the server has them
      }
    },
    [isAuthenticated, favoriteIds, token, navigate, load]
  );

  const value = { favorites, favoriteIds, isFavorited, toggleFavorite, loading };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within a <FavoritesProvider>");
  return ctx;
}