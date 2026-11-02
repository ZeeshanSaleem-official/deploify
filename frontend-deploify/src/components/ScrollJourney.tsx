'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FaGithub, FaLock } from 'react-icons/fa';
import { SiGo } from 'react-icons/si';

export default function ScrollJourney() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollYProgress, setScrollYProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      const scrollableDistance = rect.height - window.innerHeight;
      const scrolled = -rect.top;

      let progress = scrolled / scrollableDistance;
      progress = Math.max(0, Math.min(1, progress));
      setScrollYProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Determine current zone (0, 1, or 2)
  const zone = scrollYProgress < 0.33 ? 0 : scrollYProgress < 0.66 ? 1 : 2;

  return (
    <section ref={containerRef} className="relative h-[300vh] w-full z-20 border-y border-white/5">
      <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden">

        {/* Central Logo (3-plates Isometric) */}
        <div className="relative z-20 flex items-center justify-center">
          <div
            className="relative w-20 h-20 sm:w-28 sm:h-28 transition-transform duration-700"
            style={{ transform: "scaleY(0.55) rotate(45deg)" }}
          >
            {/* Bottom Plate */}
            <div className={`absolute inset-0 bg-neutral-600 transition-all duration-700 ease-out
              ${zone >= 0 ? 'translate-y-12 translate-x-12 opacity-100 shadow-2xl' : 'translate-y-16 translate-x-16 opacity-0'}
            `} />

            {/* Middle Plate */}
            <div className={`absolute inset-0 bg-neutral-400 transition-all duration-700 ease-out
              ${zone >= 1 ? 'translate-y-6 translate-x-6 opacity-100 shadow-[0_0_20px_rgba(0,0,0,0.5)]' : 'translate-y-12 translate-x-12 opacity-0'}
            `} />

            {/* Top Plate */}
            <div className={`absolute inset-0 bg-white transition-all duration-700 ease-out shadow-[0_0_20px_rgba(0,0,0,0.2)]
              ${zone >= 2 ? 'translate-y-0 translate-x-0 opacity-100' : 'translate-y-6 translate-x-6 opacity-0'}
            `} />
          </div>
        </div>

        {/* Zone Content */}
        <div className="relative z-20 w-full max-w-4xl mx-auto px-6 h-56 flex items-center justify-center mt-12">

          {/* Zone 1 Content */}
          <div className={`absolute transition-all duration-1000 ease-out transform flex flex-col items-center text-center
            ${zone === 0 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-12 scale-95 pointer-events-none'}
          `}>
            <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
              <FaGithub size={28} className="text-blue-400" />
            </div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">1. Connect Repository</h3>
            <p className="text-neutral-400 text-lg md:text-xl max-w-2xl leading-relaxed">
              Link your GitHub. We instantly detect your tech stack and prepare the deployment pipeline with zero manual configuration.
            </p>
          </div>

          {/* Zone 2 Content */}
          <div className={`absolute transition-all duration-1000 ease-out transform flex flex-col items-center text-center
            ${zone === 1 ? 'opacity-100 translate-y-0 scale-100' : zone < 1 ? 'opacity-0 translate-y-12 scale-95 pointer-events-none' : 'opacity-0 -translate-y-12 scale-95 pointer-events-none'}
          `}>
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mb-6 border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
              <SiGo size={28} className="text-cyan-400" />
            </div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">2. Engine Intercept</h3>
            <p className="text-neutral-400 text-lg md:text-xl max-w-2xl leading-relaxed">
              Our high-performance Go backend intercepts the hook, builds the image, and containerizes your application within isolated volumes.
            </p>
          </div>

          {/* Zone 3 Content */}
          <div className={`absolute transition-all duration-1000 ease-out transform flex flex-col items-center text-center
            ${zone === 2 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95 pointer-events-none'}
          `}>
            <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.3)]">
              <FaLock size={28} className="text-purple-400" />
            </div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">3. Global Routing & SSL</h3>
            <p className="text-neutral-400 text-lg md:text-xl max-w-2xl leading-relaxed">
              The proxy layer dynamically provisions SSL certificates and seamlessly routes global traffic to your new live, secure URL.
            </p>
          </div>

        </div>

        {/* Scroll Indicator */}
        <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center transition-opacity duration-500 ${zone === 2 ? 'opacity-0' : 'opacity-50 animate-bounce'}`}>
          <span className="text-xs text-gray-500 uppercase tracking-widest mb-3 font-semibold">Keep Scrolling</span>
          <div className="w-px h-12 bg-linear-to-b from-gray-400 to-transparent" />
        </div>
      </div>
    </section>
  );
}
