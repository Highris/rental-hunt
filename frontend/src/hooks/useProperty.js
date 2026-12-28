import { useEffect, useState } from "react";
import { api } from "../lib/api.js";

/**
 * Fetches a single property from GET /api/properties/:id.
 */
export function useProperty(id) {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get(`/properties/${id}`)
      .then(({ property }) => {
        if (cancelled) return;
        // Reshape owner.fullName -> owner.name so this matches the shape
        // the page's JSX already expects (no JSX changes needed).
        setListing({
        ...property,
        owner: property.owner
            ? { id: property.owner.id,name: property.owner.fullName?.trim() || "Property Owner",  phone: property.owner.phone, avatarUrl: property.owner.avatarUrl }
            : null,
        });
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
  }, [id]);

  return { listing, loading, error };
}