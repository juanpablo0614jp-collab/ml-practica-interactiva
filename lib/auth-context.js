"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { getUser, saveUser, clearUser } from "@/lib/storage";
import RoleSelector from "@/components/shared/RoleSelector";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = getUser();
    if (stored) setUser(stored);
    setLoaded(true);
  }, []);

  function login(userData) {
    saveUser(userData);
    setUser(userData);
  }

  function logout() {
    clearUser();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loaded, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthGate({ children }) {
  const { user, loaded, login } = useAuth();

  if (!loaded) return null; // Evitar flash de hydration

  if (!user) return <RoleSelector onLogin={login} />;

  return children;
}
