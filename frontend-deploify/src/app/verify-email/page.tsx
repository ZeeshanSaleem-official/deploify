import { Suspense } from "react";
import type { Metadata } from "next";
import VerifyEmailForm from "@/components/VerifyEmailForm";
import AuthHeader from "@/components/AuthHeader";

export const metadata: Metadata = {
   title: "Verify Email",
   description: "Confirm your email address to activate your account.",
};

export default function VerifyEmailPage() {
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
            <section className="theme-animation max-w-md w-full text-center border border-gray-600 rounded-2xl shadow-xl p-8">

               {/* ---- Header ---- */}
               <h1 className="text-3xl font-black">Email Verification</h1>

               <p className="mb-6 mt-2 text-sm text-white/60">
                  Please Click the button below to verify your email. <br />
                  If you didn&apos;t create an account with us, please ignore this.
               </p>

               {/* ---- Client-side verify form ---- */}
               <Suspense fallback={<div className="py-10 text-center">Loading...</div>}>
                  <VerifyEmailForm />
               </Suspense>

               {/* ---- Info note ---- */}
               <div className="mt-6 text-center text-white/60 text-xs max-w-[250px] mx-auto border-l border-white rounded-xl py-3">
                  Note: If you don&apos;t receive the email, please check your spam folder or contact support.
               </div>

               {/* ---- Expiry notice ---- */}
               <p className="text-white/60 text-xs mt-6">
                  This link will expire in 30 minutes.
               </p>

            </section>
         </main>
      </div>
   );
}
