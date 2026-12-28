import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

/** Asks our backend for a route from `from` to a property. */
export function useDirections({ propertyId, from, mode }) {
  const { token } = useAuth();
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Rounded, so tiny GPS wobbles don't trigger a new request.
  const fromKey = from ? `${from.latitude.toFixed(5)},${from.longitude.toFixed(5)}` : null;

  useEffect(() => {
    if (!propertyId || !fromKey) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const query = new URLSearchParams({ propertyId, from: fromKey, mode });
    api
      .get(`/directions?${query}`, token)
      .then((data) => {
        if (!cancelled) setRoute(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setRoute(null);
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [propertyId, fromKey, mode, token]);

  return { route, loading, error };
}