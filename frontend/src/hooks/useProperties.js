import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

/**
 * Fetches a filtered/paginated property list from GET /api/properties.
 * Re-fetches whenever `params` changes (compared by JSON content, not
 * reference, so passing a fresh object each render is fine).
 */
export function useProperties(params = {}) {
  const [listings, setListings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const queryKey = JSON.stringify(params);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
    ).toString();

    api
      .get(`/properties${query ? `?${query}` : ""}`)
      .then(({ data, totalCount, totalPages }) => {
        if (cancelled) return;
        setListings(data);
        setTotalCount(totalCount);
        setTotalPages(totalPages);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  return { listings, totalCount, totalPages, loading, error };
}