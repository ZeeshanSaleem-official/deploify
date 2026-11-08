import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import AuthHeader from "@/components/AuthHeader";

export const metadata: Metadata = {
   title: "Reset Password",
   description: "Securely reset your account password.",
};

export default function ResetPasswordPage() {
   return (
      <div
         style={{
            backgroundImage: "url(/bg-auth.webp)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed"
         }}
         className="min-h-screen"
      >
         <AuthHeader />
         <main
            className="min-h-screen flex items-center justify-center text-gray-100 p-6"
            role="main"
            style={{
               backgroundImage: "url(/bg-auth.webp)",
               backgroundSize: "cover",
               backgroundPosition: "center",
               backgroundAttachment: "fixed"
            }}
         >
            <section className="theme-animation max-w-md w-full border border-gray-600 rounded-2xl shadow-xl p-8">

               {/* ---- Header ---- */}
               <header className="mb-2 text-center">
                  <h1 className="text-2xl font-black">
                     Reset your password
                  </h1>
                  <p className="text-sm text-gray-300 font-semibold mt-1">
                     Enter your new password to secure your account.
                  </p>
               </header>

               {/* ---- Client-side reset form ---- */}
               <Suspense fallback={<div className="py-10 text-center">Loading...</div>}>
                  <ResetPasswordForm />
               </Suspense>

               {/* ---- Navigation back to login ---- */}
               <nav aria-label="Account navigation" className="mt-5 text-center">
                  <p className="text-xs text-gray-400">
                     This link will expire in 30 minutes.
                  </p>
                  <p className="text-xs text-gray-400 mt-10">
                     Remember your password?{" "}
                     <Link
                        href="/login"
                        className="text-white underline"
                        aria-label="Navigate to login page"
                     >
                        Back to Login.
                     </Link>
                  </p>
               </nav>

               {/* ---- Legal footer ---- */}
               <footer className="mt-2 text-xs text-gray-400 text-center">
                  Need help? Contact our{" "}
                  <Link href="/contact" className="underline text-blue-500">
                     Support Team
                  </Link>
                  .
               </footer>

            </section>
         </main>
      </div>
   );
}