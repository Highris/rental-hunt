import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { api } from "../lib/api.js";

const AuthContext = createContext(null);
const TOKEN_KEY = "rental-hunt-token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me", token)
      .then(({ user }) => setUser(user))
      .catch(() => {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  function persistToken(nextToken) {
    setToken(nextToken);
    if (nextToken) window.localStorage.setItem(TOKEN_KEY, nextToken);
    else window.localStorage.removeItem(TOKEN_KEY);
  }

  const requestAccess = useCallback(async ({ identifier, method, role }) => {
    if (!identifier) throw new Error(`Enter your ${method === "email" ? "email" : "phone number"}.`);
    const result = await api.post("/auth/request-otp", { identifier, method, role });
    setPendingVerification({ identifier, method, role });
    return result;
  }, []);

  const verifyOtp = useCallback(
    async (code) => {
      if (!pendingVerification) throw new Error("Nothing to verify — start over from the login screen.");
      const { identifier } = pendingVerification;
      const { token: newToken, user: newUser } = await api.post("/auth/verify-otp", { identifier, code });
      persistToken(newToken);
      setUser(newUser);
      setPendingVerification(null);
      return newUser;
    },
    [pendingVerification]
  );

  const logout = useCallback(() => {
    persistToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
  async (changes) => {
    const { user: updated } = await api.patch("/auth/me", changes, token);
    setUser(updated); // the whole app sees the new name/photo right away
    return updated;
  },
  [token]
);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user),
    role: user?.role || null,
    pendingVerification,
    loading,
    requestAccess,
    verifyOtp,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an <AuthProvider>");
  return ctx;
}