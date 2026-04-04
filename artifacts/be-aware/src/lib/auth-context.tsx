import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

export interface AuthUser {
  id: number;
  email: string;
  firstName: string | null;
  role: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoaded: boolean;
  isSignedIn: boolean;
  signOut: (callback?: () => void) => Promise<void>;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AuthUser | null) => {
        setUser(data);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setIsLoaded(true);
      });
  }, []);

  const signOut = useCallback(async (callback?: () => void) => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    qc.clear();
    callback?.();
  }, [qc]);

  return (
    <AuthContext.Provider value={{ user, isLoaded, isSignedIn: user !== null, signOut, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return {
    isSignedIn: ctx.isSignedIn,
    isLoaded: ctx.isLoaded,
    signOut: ctx.signOut,
  };
}

export function useUser() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useUser must be used inside AuthProvider");
  return {
    user: ctx.user,
    isLoaded: ctx.isLoaded,
    setUser: ctx.setUser,
  };
}
