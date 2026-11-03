import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authApi, type LoginInput, type ProfileInput, type RegisterInput } from "@/api/auth";
import type { User } from "@/types/domain";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginInput) => Promise<User>;
  register: (payload: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  updateProfile: (payload: ProfileInput) => Promise<User>;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const refresh = useCallback(async () => {
    try { setUser((await authApi.me()).user); }
    catch { setUser(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const login = useCallback(async (credentials: LoginInput) => {
    const user = (await authApi.login(credentials)).user;
    setUser(user);
    return user;
  }, []);
  const register = useCallback(async (payload: RegisterInput) => {
    const user = (await authApi.register(payload)).user;
    setUser(user);
    return user;
  }, []);
  const updateProfile = useCallback(async (payload: ProfileInput) => {
    const user = (await authApi.updateProfile(payload)).user;
    setUser(user);
    return user;
  }, []);
  const logout = useCallback(async () => {
    try { await authApi.logout(); }
    finally { setUser(null); queryClient.clear(); }
  }, [queryClient]);
  return <AuthContext.Provider value={{ user, loading, login, register, logout, refresh, updateProfile }}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
