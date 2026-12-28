import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

/** The owner's own listings and activity feed, plus the actions on them. */
export function useOwnerDashboard() {
  const { token, isAuthenticated } = useAuth();
  const [listings, setListings] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    Promise.all([api.get("/owner/listings", token), api.get("/owner/activity", token)])
      .then(([listingsRes, activityRes]) => {
        setListings(listingsRes.listings);
        setActivity(activityRes.activity);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  async function deleteListing(id) {
    await api.delete(`/properties/${id}`, token);
    setListings((prev) => prev.filter((l) => l.id !== id));
  }

  async function setListingStatus(id, status) {
    await api.patch(`/properties/${id}`, { status }, token);
    load();
  }

  return { listings, activity, loading, error, reload: load, deleteListing, setListingStatus };
}