import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

/** The admin review queue for one tab (pending, verified, or rejected). */
export function useAdminReview(status) {
  const { token } = useAuth();
  const [properties, setProperties] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, verified: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .get(`/admin/properties?status=${status}`, token)
      .then(({ properties, counts }) => {
        setProperties(properties);
        setCounts(counts);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, token]);

  useEffect(() => {
    load();
  }, [load]);

  async function verify(id) {
    await api.patch(`/admin/properties/${id}/verify`, {}, token);
    load();
  }

  async function reject(id, reason) {
    await api.patch(`/admin/properties/${id}/reject`, { reason }, token);
    load();
  }

  return { properties, counts, loading, error, verify, reject };
}