import Link from "next/link";
import Terminal from "@/components/Terminal";

export default function Hero() {
    return (
        <section
            className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pb-32 sm:pt-20 lg:px-8"
            aria-labelledby="hero-heading"
        >
            <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-center">
                {/* ── Left column: Copy ───────────────────────── */}
                <div className="flex flex-1 flex-col items-start">
                    {/* ── Announcement pill ──────────────────── */}
                    <Link
                        href="/login"
                        className="group mb-8 inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/4 px-4 py-1.5 text-[13px] font-medium text-neutral-300 backdrop-blur-sm transition-all duration-300 hover:border-white/15 hover:bg-white/7 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
                    >
                        login with github
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            className="transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        >
                            <path
                                d="M6.5 3.5L11 8L6.5 12.5"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </Link>

                    {/* ── Heading ─────────────────────────────── */}
                    <h1
                        id="hero-heading"
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="max-w-[14ch] text-[clamp(3rem,8vw,5.5rem)] font-normal leading-[0.95] tracking-[-0.02em] text-white"
                    >
                        Deploy at
                        <br />
                        <span className="italic">lightning</span> speed
                    </h1>

                    {/* ── Sub-heading ─────────────────────────── */}
                    <p className="mt-6 max-w-lg text-base leading-relaxed text-neutral-400 sm:mt-8 sm:text-[17px]">
                        The fastest way to ship your apps to production.
                        <br className="hidden sm:block" />
                        Deploy frontend and backend services at scale.
                    </p>

                    {/* ── CTA buttons ─────────────────────────── */}
                    <div className="mt-10 flex items-center gap-5 sm:mt-12">
                        <Link
                            href="/register"
                            className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-[14px] font-semibold text-black shadow-sm transition-all duration-200 hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.97]"
                        >
                            Get started
                        </Link>

                        <Link
                            href="/docs"
                            className="text-[14px] font-medium text-neutral-300 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                        >
                            Documentation
                        </Link>
                    </div>
                </div>

                {/* ── Right column: Terminal ──────────────────── */}
                <div className="w-full lg:flex-1">
                    <Terminal />
                </div>
            </div>
        </section>
    );
}
