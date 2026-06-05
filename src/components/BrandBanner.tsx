export default function BrandBanner() {
    return (
        <section
            className="flex flex-col justify-center items-center overflow-hidden relative"
            aria-label="Deploify brand"
        >
            <div className="w-full max-w-7xl mx-auto px-4 relative">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 35 325 63" className="w-full h-auto block">
                    <defs>
                        {/* The Mask exactly matching the logo */}
                        <mask id="logo-mask">
                            <g transform="translate(0, 39.5)">
                                <polygon points="50,24 85,39 50,54 15,39" fill="white" />
                                <polygon points="50,12 85,27 50,42 15,27" fill="white" />
                                <polygon points="50,0 85,15 50,30 15,15" fill="white" />
                            </g>
                            <text
                                x="90"
                                y="85"
                                fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
                                fontSize="52"
                                fontWeight="800"
                                fill="white"
                                letterSpacing="-1.5">
                                Deploify
                            </text>
                            <circle cx="310" cy="85" r="9" fill="white" />
                        </mask>

                        {/* The Shimmer Gradient */}
                        <linearGradient id="shimmer-gradient" gradientTransform="skewX(-20)" x1="-50%" y1="0%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="transparent" />
                            <stop offset="40%" stopColor="transparent" />
                            <stop offset="50%" stopColor="white" />
                            <stop offset="60%" stopColor="transparent" />
                            <stop offset="100%" stopColor="transparent" />
                            <animate id="animX1" attributeName="x1" from="-50%" to="120%" dur="2.5s" begin="0s; animX1.end + 0.3s" />
                            <animate id="animX2" attributeName="x2" from="0%" to="170%" dur="2.5s" begin="0s; animX2.end + 0.3s" />
                        </linearGradient>
                    </defs>

                    {/* Base Logo wrapped in a group for opacity control */}
                    <g opacity={0.1}>
                        <g transform="translate(0, 39.5)">
                            <polygon points="50,24 85,39 50,54 15,39" fill="white" opacity="0.7" />
                            <polygon points="50,12 85,27 50,42 15,27" fill="white" opacity="0.8" />
                            <polygon points="50,0 85,15 50,30 15,15" fill="white" />
                        </g>

                        <text
                            x="90"
                            y="85"
                            fontFamily="-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
                            fontSize="52"
                            fontWeight="800"
                            fill="white"
                            letterSpacing="-1.5">
                            Deploify
                        </text>

                        <circle cx="310" cy="85" r="9" fill="#06B6D4" />
                    </g>

                    {/* Shimmer Overlay */}
                    <rect
                        x="0"
                        y="35"
                        width="325"
                        height="63"
                        fill="url(#shimmer-gradient)"
                        mask="url(#logo-mask)"
                        opacity={0.7}
                        className="pointer-events-none"
                    />
                </svg>
            </div>

        </section>
    );
}