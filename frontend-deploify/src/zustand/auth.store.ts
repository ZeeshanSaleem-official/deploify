import { create } from "zustand";

interface AuthStore {
   user: unknown | null;
   setUser: (user: unknown | null) => void;

   isAuthenticated: boolean;
   setIsAuthenticated: (isAuthenticated: boolean) => void;

   accessToken: string | null;
   setAccessToken: (accessToken: string | null) => void;

   clearAuth: () => void;

   persistAuth: (user: unknown, accessToken: string) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({

   user: null,
   setUser: (user: unknown | null) => set({ user }),

   isAuthenticated: false,
   setIsAuthenticated: (isAuthenticated: boolean) => set({ isAuthenticated }),

   accessToken: null,
   setAccessToken: (accessToken: string | null) => set({ accessToken }),

   clearAuth: () => set({
      user: null,
      isAuthenticated: false,
      accessToken: null
   }),

   persistAuth: (user: unknown, accessToken: string) => set({
      user,
      accessToken,
      isAuthenticated: true
   }),
}));