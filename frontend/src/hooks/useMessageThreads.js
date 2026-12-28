import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * List of conversations for the logged-in user — powers the dashboard
 * Messages card/tab.
 */
export function useMessageThreads() {
  const { token, isAuthenticated } = useAuth();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    api
      .get("/messages/threads", token)
      .then(({ threads }) => setThreads(threads))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, isAuthenticated]);

  return { threads, loading, error };
}