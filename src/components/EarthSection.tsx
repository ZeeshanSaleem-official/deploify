import React from "react";
import RenderEarth from "./RenderEarth";

const EarthSection = () => {
  return (
    <section className="relative w-full overflow-hidden bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

        {/* Text Content */}
        <div className="w-full lg:w-1/2 flex flex-col items-start text-left relative z-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs font-semibold text-white tracking-wider uppercase">Instant Deployments</span>
          </div>

          <h2
            style={{ fontFamily: "var(--font-serif), serif" }}
            className="max-w-[14ch] text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black"
          >
            Your Code, <br className="hidden md:block" />
            <span className="italic font-normal">
              Live to the World.
            </span>
          </h2>

          <p className="my-5 max-w-lg text-base leading-relaxed text-neutral-400">
            Transform your server into a powerful deployment engine. Push your code once, and we&apos;ll instantly build, secure, and serve your application to users across the globe.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-lg text-white">
            <div className="flex flex-col p-4 rounded-2xl bg-white/4 border border-white/10 backdrop-blur-sm transition-all hover:bg-white/6">
              <span className="text-3xl font-bold mb-1">Zero</span>
              <span className="text-sm font-medium">Configuration</span>
            </div>
            <div className="flex flex-col p-4 rounded-2xl bg-white/4 border border-white/10 backdrop-blur-sm transition-all hover:bg-white/6">
              <span className="text-3xl font-bold mb-1">100%</span>
              <span className="text-sm font-medium">Server Ownership</span>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center my-14">
          <RenderEarth />
        </div>
      </div>
    </section>
  );
};

export default EarthSection;
