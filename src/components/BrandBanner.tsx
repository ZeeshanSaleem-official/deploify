export default function BrandBanner() {
    return (
        <section
            className="relative overflow-hidden opacity-10"
            aria-label="Deploify brand"
        >
            {/* Logo */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="Deploify Logo" className="max-w-7xl" />

            {/* Diagonal glow sweep — moves left to right at an italic angle */}
            <div
                className="pointer-events-none absolute inset-0 animate-[shimmer_5s_ease-in-out_infinite]"
                aria-hidden="true"
                style={{
                    background:
                        "linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.15) 45%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0.15) 55%, transparent 80%)",
                    backgroundSize: "200% 100%",
                }}
            />

            {/* Keyframes injected once via inline style tag */}
            <style>{`
                @keyframes shimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
            `}</style>
        </section>
    );
}