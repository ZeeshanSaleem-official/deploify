"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/zustand/auth.store";

/**
 * Client-side route guard for protected pages.
 *
 * Checks the Zustand auth state. If the user is not
 * authenticated, they are redirected to /login.
 *
 * Usage: wrap any protected layout or page:
 *   <ProtectedRoute>{children}</ProtectedRoute>
 */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
   const router = useRouter();
   const { isAuthenticated } = useAuthStore();

   useEffect(() => {
      if (!isAuthenticated) {
         router.replace("/login");
      }
   }, [isAuthenticated, router]);

   if (!isAuthenticated) {
      return (
         <div className="flex items-center justify-center min-h-screen bg-black">
            <div className="flex flex-col items-center gap-4">
               <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
               <p className="text-sm text-white/60 font-medium tracking-wide">
                  Redirecting…
               </p>
            </div>
         </div>
      );
   }

   return <>{children}</>;
}