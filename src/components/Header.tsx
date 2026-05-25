import Link from "next/link";

/** Centralized navigation config — single source of truth for all header links */
const NAV_LINKS = [
    { href: "/features", label: "Features" },
    { href: "/company", label: "Company" },
    { href: "/resources", label: "Resources" },
    { href: "/help", label: "Help" },
    { href: "/docs", label: "Docs" },
    { href: "/ai", label: "AI" },
    { href: "/pricing", label: "Pricing" },
] as const;

export default function Header() {
    return (
        <header className="sticky top-0 z-50 w-full bg-transparent ">
            <nav
                className="mx-auto h-18 flex max-w-7xl items-center justify-between px-4 sm:px-6 py-5 backdrop-blur-md"
                aria-label="Primary navigation"
            >
                <Link
                    href="/"
                    className=""
                    aria-label="Deploify — Go to homepage"
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.svg" alt="Deploify Logo" className="w-48 h-48" />
                </Link>

                <ul className="hidden items-center gap-1 md:flex" role="list">
                    {NAV_LINKS.map(({ href, label }) => (
                        <li key={href}>
                            <Link
                                href={href}
                                className="rounded-md px-3 py-1.5 text-[13px] font-medium text-neutral-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                            >
                                {label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="flex items-center gap-4">
                    <Link
                        href="/login"
                        className="text-[13px] font-medium text-neutral-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                    >
                        Log in
                    </Link>

                    <Link
                        href="/register"
                        className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-black shadow-sm transition-all duration-200 hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.97]"
                    >
                        Get started
                    </Link>
                </div>
            </nav>
        </header>
    );
}
