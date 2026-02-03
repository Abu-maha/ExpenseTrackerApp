import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const token = localStorage.getItem("auth_token");
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchUser(token) {
    try {
      const result = await api.get("/api/auth/me");
      setUser(result.user);
    } catch (err) {
      console.error("Failed to fetch user:", err);
      localStorage.removeItem("auth_token");
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    const result = await api.post("/api/auth/login", { email, password });
    localStorage.setItem("auth_token", result.session.access_token);
    setUser(result.user);
    return result;
  }

  async function signup(email, password) {
    const result = await api.post("/api/auth/signup", { email, password });
    // If auto-login (no email confirmation), set user
    if (result.session) {
      localStorage.setItem("auth_token", result.session.access_token);
      setUser(result.user);
    }
    return result;
  }

  async function logout() {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    }
    localStorage.removeItem("auth_token");
    setUser(null);
  }

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
