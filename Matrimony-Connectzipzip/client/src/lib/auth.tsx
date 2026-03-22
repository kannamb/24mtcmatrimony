import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  loginWithPassword: (phone: string, password: string) => Promise<User>;
  adminLogin: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const restoringRef = useRef(false);

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser || isLoading || user || restoringRef.current) return;

      restoringRef.current = true;
      try {
        const idToken = await firebaseUser.getIdToken();
        const res = await apiRequest("POST", "/api/auth/firebase-phone", {
          idToken,
          phone: firebaseUser.phoneNumber,
        });
        if (res.ok) {
          const data = await res.json();
          const restored = data.user ?? data;
          qc.setQueryData(["/api/auth/me"], restored);
        }
      } catch {
      } finally {
        restoringRef.current = false;
      }
    });
    return () => unsubscribe();
  }, [isLoading, user, qc]);

  const loginWithPassword = async (phone: string, password: string): Promise<User> => {
    const res = await apiRequest("POST", "/api/auth/login", { phone, password });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message);
    }
    const data = await res.json();
    qc.setQueryData(["/api/auth/me"], data);
    return data;
  };

  const adminLogin = async (email: string, password: string): Promise<User> => {
    const res = await apiRequest("POST", "/api/auth/admin-login", { email, password });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message);
    }
    const data = await res.json();
    qc.setQueryData(["/api/auth/me"], data);
    return data;
  };

  const logout = async () => {
    await apiRequest("POST", "/api/auth/logout");
    await auth.signOut();
    qc.setQueryData(["/api/auth/me"], null);
    qc.clear();
  };

  return (
    <AuthContext.Provider value={{ user: user ?? null, isLoading, loginWithPassword, adminLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
