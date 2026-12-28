import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Full conversation with one other person, optionally scoped to a property.
 * Used by the "Message Owner" chat modal and an owner replying from their
 * dashboard.
 */
export function useMessageThread({ otherUserId, propertyId }) {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    if (!otherUserId || !token) return;
    setLoading(true);
    const query = new URLSearchParams({ with: otherUserId, ...(propertyId ? { propertyId } : {}) });
    api
      .get(`/messages/thread?${query}`, token)
      .then(({ messages }) => setMessages(messages))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [otherUserId, propertyId, token]);

  useEffect(() => {
    load();
  }, [load]);

  async function sendMessage(text) {
    const { message } = await api.post("/messages", { recipientId: otherUserId, propertyId, body: text }, token);
    setMessages((prev) => [...prev, message]);
  }

  return { messages, loading, error, sendMessage };
}