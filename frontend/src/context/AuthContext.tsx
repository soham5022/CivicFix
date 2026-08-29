"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "@/types";
import { authService } from "@/services/authService";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  demoLogin: (role: UserRole) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage on mount
    const storedToken = authService.getToken();
    const storedUser = authService.getCurrentUser();
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
    } else {
      // Set default demo citizen if first time visiting
      const defaultDemoUser: User = {
        id: "demo-citizen-id",
        email: "citizen@civicfix.org",
        full_name: "Aarav Sharma",
        role: "CITIZEN",
        is_active: true,
        created_at: new Date().toISOString(),
      };
      setUser(defaultDemoUser);
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string = "demo123") => {
    try {
      const res = await authService.login(email, password);
      setUser(res.user);
      setToken(res.access_token);
    } catch (e) {
      // Fallback demo user simulation if backend offline
      let role: UserRole = "CITIZEN";
      let name = "Aarav Sharma";
      if (email.includes("authority")) {
        role = "AUTHORITY";
        name = "Officer Rajesh Deshmukh";
      } else if (email.includes("admin")) {
        role = "ADMIN";
        name = "Executive Commissioner Kulkarni";
      }
      const demoU: User = {
        id: `demo-${role.toLowerCase()}`,
        email,
        full_name: name,
        role,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      setUser(demoU);
      setToken("demo_token_offline");
      localStorage.setItem("civicfix_user", JSON.stringify(demoU));
      localStorage.setItem("civicfix_token", "demo_token_offline");
    }
  };

  const demoLogin = async (role: UserRole) => {
    let email = "citizen@civicfix.org";
    if (role === "AUTHORITY") email = "authority@civicfix.org";
    if (role === "ADMIN") email = "admin@civicfix.org";
    await login(email, "demo123");
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        demoLogin,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
