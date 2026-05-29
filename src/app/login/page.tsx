import Link from "next/link";
import LoginForm from "@/components/LoginForm";
import AuthHeader from "@/components/AuthHeader";

export default function LoginPage() {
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
               <header className="mb-1 text-center">
                  <h1 className="text-2xl font-black">
                     Login to your account
                  </h1>
                  <p className="text-sm text-gray-300 font-semibold mt-1">
                     Login to get access — secure and simple.
                  </p>
               </header>

               {/* ---- Client-side login form ---- */}
               <LoginForm />

               {/* ---- Forgot password ---- */}
               <nav aria-label="Password recovery" className="mt-4 flex justify-end">
                  <Link
                     href="/request-password-reset"
                     className="text-xs text-white/80 hover:text-white transition"
                     aria-label="Navigate to password reset page"
                  >
                     Forgot your password?
                  </Link>
               </nav>

               {/* ---- Navigation to register ---- */}
               <nav aria-label="Account navigation" className="mt-10 text-center text-xs text-gray-400">
                  Don&apos;t have an account?{" "}
                  <Link
                     href="/register"
                     className="text-white underline"
                     aria-label="Navigate to registration page"
                  >
                     Register.
                  </Link>
               </nav>

               {/* ---- Legal footer ---- */}
               <footer className="mt-4 text-xs text-gray-400 text-center">
                  By continuing you agree to our{" "}
                  <Link href="/terms" className="underline text-blue-500">
                     Terms
                  </Link>
                  {" "}and{" "}
                  <Link href="/privacy" className="underline text-blue-500">
                     Privacy Policy
                  </Link>
                  .
               </footer>

            </section>
         </main>
      </div>
   );
}
