import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import RequestPasswordResetForm from "@/components/RequestPasswordResetForm";
import AuthHeader from "@/components/AuthHeader";

export const metadata: Metadata = {
   title: "Forgot Password",
   description: "No worries! Enter your email address and we'll send you a link to reset your password.",
};

export default function RequestPasswordResetPage() {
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
         >
            <section className="theme-animation max-w-md w-full border border-gray-600 rounded-2xl shadow-xl p-8">

               {/* ---- Header ---- */}
               <header className="mb-2 text-center">
                  <h1 className="text-2xl font-black">
                     Forgot Password?
                  </h1>
                  <p className="text-sm text-gray-300 font-semibold mt-1">
                     No worries! Enter your email address and we&apos;ll send you a link to reset your password.
                  </p>
               </header>

               {/* ---- Client-side request form ---- */}
               <Suspense fallback={<div className="py-10 text-center">Loading form...</div>}>
                  <RequestPasswordResetForm />
               </Suspense>

               {/* ---- Info note ---- */}
               <div className="mt-6 text-center text-white/60 text-xs max-w-[250px] mx-auto border-l border-white rounded-xl py-3">
                  Note: If you don&apos;t receive the email, please check your spam folder or contact support.
               </div>

               {/* ---- Navigation back to login ---- */}
               <nav aria-label="Account navigation" className="mt-14 text-center">
                  <p className="text-xs text-gray-400">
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

            </section>
         </main>
      </div>
   );
}