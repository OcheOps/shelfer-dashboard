import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role } from "@/types/models";

interface AuthUser {
  id: string;
  tenant_id: string;
  role: Role;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: AuthUser) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split(".")[1];
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,

      setTokens: (access, refresh) => {
        const payload = parseJwtPayload(access);
        const user = payload
          ? {
              id: payload.sub as string,
              tenant_id: payload.tenant_id as string,
              role: payload.role as Role,
            }
          : null;
        set({ accessToken: access, refreshToken: refresh, user });
      },

      setUser: (user) => set({ user }),

      logout: () =>
        set({ accessToken: null, refreshToken: null, user: null }),

      isAuthenticated: () => {
        const { accessToken } = get();
        if (!accessToken) return false;
        const payload = parseJwtPayload(accessToken);
        if (!payload?.exp) return false;
        return (payload.exp as number) * 1000 > Date.now();
      },
    }),
    {
      name: "shelfer-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    }
  )
);
