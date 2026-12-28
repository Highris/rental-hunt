import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Bookings for whoever is logged in. The backend decides whether that
 * means "my requests" (tenant) or "requests on my homes" (owner).
 */
export function useBookings() {
  const { token, isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get("/bookings", token)
      .then(({ bookings }) => setBookings(bookings))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  async function createBooking({ propertyId, unitId, viewingDate }) {
    const { booking } = await api.post("/bookings", { propertyId, unitId, viewingDate }, token);
    load();
    return booking;
  }

  async function updateBooking(id, changes) {
    const { booking } = await api.patch(`/bookings/${id}`, changes, token);
    load();
    return booking;
  }

  async function cancelBooking(id) {
    await api.delete(`/bookings/${id}`, token);
    load();
  }

  return { bookings, loading, error, reload: load, createBooking, updateBooking, cancelBooking };
}