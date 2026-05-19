import { create } from "zustand";

interface AuthStore {
   user: any | null;
   setUser: (user: any | null) => void;

   isAuthenticated: boolean;
   setIsAuthenticated: (isAuthenticated: boolean) => void;

   accessToken: string | null;
   setAccessToken: (accessToken: string | null) => void;

   clearAuth: () => void;

   persistAuth: (user: any, accessToken: string) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({

   user: null,
   setUser: (user: any | null) => set({ user }),

   isAuthenticated: false,
   setIsAuthenticated: (isAuthenticated: boolean) => set({ isAuthenticated }),

   accessToken: null,
   setAccessToken: (accessToken: string | null) => set({ accessToken }),

   clearAuth: () => set({
      user: null,
      isAuthenticated: false,
      accessToken: null
   }),

   persistAuth: (user: any, accessToken: string) => set({
      user,
      accessToken,
      isAuthenticated: true
   }),
}));