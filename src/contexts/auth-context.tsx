"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";

interface AuthState {
  isAuthenticated: boolean;
  username: string | null;
  vua: string | null;
  accessToken: string | null;
  consentId: string | null;
}

interface AuthContextType extends AuthState {
  isHydrated: boolean;
  login: (
    username: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  setVua: (vua: string) => void;
  setConsentId: (consentId: string | null) => void;
  logout: () => void;
}

const STORAGE_KEYS = {
  AUTH: "xylar_auth",
  VUA: "xylar_vua",
  ACCESS_TOKEN: "xylar_access_token",
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    username: null,
    vua: null,
    accessToken: null,
    consentId: null,
  });
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEYS.AUTH);
    const storedVua = sessionStorage.getItem(STORAGE_KEYS.VUA);
    const storedToken = sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (stored && storedToken) {
      try {
        const { username } = JSON.parse(stored);
        api.setToken(storedToken);
        setAuth({
          isAuthenticated: true,
          username,
          vua: storedVua,
          accessToken: storedToken,
          consentId: null,
        });
      } catch {
        sessionStorage.removeItem(STORAGE_KEYS.AUTH);
        sessionStorage.removeItem(STORAGE_KEYS.VUA);
        sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      }
    }
    setIsHydrated(true);
  }, []);

  const login = async (username: string, password: string) => {
    if (!username.trim() || !password.trim()) {
      return {
        success: false,
        error: "Please enter both username and password",
      };
    }
    try {
      const { accessToken } = await api.login({
        username: username.trim(),
        password,
      });
      const state: AuthState = {
        isAuthenticated: true,
        username: username.trim(),
        vua: sessionStorage.getItem(STORAGE_KEYS.VUA),
        accessToken,
        consentId: null,
      };
      setAuth(state);
      sessionStorage.setItem(
        STORAGE_KEYS.AUTH,
        JSON.stringify({ username: state.username }),
      );
      sessionStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      return { success: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { success: false, error: err.message };
      }
      return { success: false, error: "Login failed. Please try again." };
    }
  };

  const setVua = (vua: string) => {
    const trimmed = vua.trim();
    if (!trimmed) return;
    sessionStorage.setItem(STORAGE_KEYS.VUA, trimmed);
    setAuth((prev) => ({ ...prev, vua: trimmed }));
  };

  const setConsentId = (consentId: string | null) => {
    setAuth((prev) => ({ ...prev, consentId }));
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem(STORAGE_KEYS.VUA);
    sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    api.setToken(null);
    setAuth({
      isAuthenticated: false,
      username: null,
      vua: null,
      accessToken: null,
      consentId: null,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        isHydrated,
        login,
        setVua,
        setConsentId,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
