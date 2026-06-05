import Link from "next/link";

export default function AuthHeader() {
   return (
      <nav className="relative z-10 flex items-center justify-between pt-4 px-8 lg:px-16 bg-transparent">
         <Link
            href="/"
            className=""
            aria-label="Deploify — Go to homepage"
         >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="Deploify Logo" className="h-10" />
         </Link>
         <Link
            href="/"
            className="text-sm text-white/50 hover:text-white transition-colors duration-300"
         >
            ← Back to home
         </Link>
      </nav>
   )
}