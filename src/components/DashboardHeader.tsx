"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/zustand/auth.store";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { FiLogOut } from "react-icons/fi";

interface DashboardHeaderProps {
   user: any
}

export default function DashboardHeader({ user }: DashboardHeaderProps) {
   const router = useRouter();
   const { clearAuth } = useAuthStore();
   const [isLoggingOut, setIsLoggingOut] = useState(false);

   const handleLogout = useCallback(async () => {
      setIsLoggingOut(true);
      try {
         await axiosInstance.post("/auth/logout");
         toast.success("Logged out successfully");
      } catch {
         // Even if the backend call fails, clear client state
         toast.error("Logout failed, clearing session locally");
      } finally {
         clearAuth();
         router.replace("/login");
      }
   }, [clearAuth, router]);

   return (
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10">
         <h1 className="text-lg font-bold tracking-tight">
            {user.fullName}'s Dashboard
         </h1>

         <div className="flex items-center gap-4">
            {user?.email && (
               <span className="hidden sm:inline text-sm text-white/50">
                  {user.email}
               </span>
            )}

            <button
               id="logout-btn"
               onClick={handleLogout}
               disabled={isLoggingOut}
               className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg
                          bg-white/5 border border-white/10 text-white/80
                          hover:bg-red-500/15 hover:border-red-500/30 hover:text-red-400
                          transition-all duration-200 cursor-pointer
                          disabled:opacity-50 disabled:cursor-not-allowed"
               aria-label="Sign out of your account"
            >
               {isLoggingOut ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
               ) : (
                  <FiLogOut size={16} />
               )}
               {isLoggingOut ? "Signing out…" : "Sign out"}
            </button>
         </div>
      </header>
   );
}
