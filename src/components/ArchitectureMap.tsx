'use client';
import React, { useState } from 'react';
import { FaGlobe, FaServer, FaDatabase, FaLock } from 'react-icons/fa';
import { SiNextdotjs, SiReact, SiVite } from 'react-icons/si';

export default function ArchitectureMap() {
  const [isFlowActive, setIsFlowActive] = useState(false);

  return (
    <section className="py-24 px-4 max-w-6xl mx-auto relative z-10">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 mb-6 tracking-tight">
          Enterprise-Grade Architecture
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Hover over the architecture below to see how our multi-tenant infrastructure securely routes traffic while keeping environments completely isolated.
        </p>
      </div>

      <div
        className="relative max-w-4xl mx-auto p-8 rounded-3xl border border-white/10 backdrop-blur-2xl overflow-hidden cursor-crosshair group"
        onMouseEnter={() => setIsFlowActive(true)}
        onMouseLeave={() => setIsFlowActive(false)}
      >
        {/* Animated Background Gradient */}
        <div className={`
          absolute inset-0 bg-linear-to-tr from-blue-900/10 via-purple-900/5 to-green-900/10 
          transition-opacity duration-700 ${isFlowActive ? 'opacity-100' : 'opacity-0'} pointer-events-none
        `} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative z-10">

          {/* Node 1: Public Internet */}
          <div className="flex flex-col items-center relative z-20">
            <div className={`
              w-24 h-24 rounded-2xl flex items-center justify-center
              transition-all duration-500 
              ${isFlowActive ? 'bg-blue-500/10 border-blue-500/50 shadow-[0_0_40px_rgba(59,130,246,0.3)] scale-110' : 'bg-white/5 border-white/10'}
              border-2
            `}>
              <FaGlobe size={36} className={`transition-colors duration-500 ${isFlowActive ? 'text-blue-400' : 'text-gray-500'}`} />
            </div>
            <span className={`mt-6 font-semibold transition-colors duration-300 ${isFlowActive ? 'text-blue-100' : 'text-gray-400'}`}>
              Public Internet
            </span>
          </div>

          {/* Connection Line 1 (Desktop) */}
          <div className="hidden md:block absolute top-[40%] left-[20%] w-[30%] h-1 -translate-y-1/2 overflow-hidden rounded-full z-0">
            <div className="w-full h-full bg-gray-800" />
            <div className={`
              absolute inset-0 h-full bg-linear-to-r from-blue-500 to-purple-500 
              transition-all duration-700 origin-left
              ${isFlowActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}
            `} />
            {isFlowActive && (
              <div className="absolute top-1/2 left-0 w-3 h-3 rounded-full bg-white shadow-[0_0_15px_white] -translate-y-1/2 animate-[ping_1.5s_linear_infinite]" />
            )}
          </div>

          {/* Node 2: Reverse Proxy */}
          <div className="flex flex-col items-center relative z-20">
            <div className={`
              w-28 h-28 rounded-2xl flex items-center justify-center relative
              transition-all duration-500 delay-100
              ${isFlowActive ? 'bg-purple-500/10 border-purple-500/50 shadow-[0_0_40px_rgba(168,85,247,0.3)] scale-110' : 'bg-white/5 border-white/10'}
              border-2
            `}>
              <FaServer size={40} className={`transition-colors duration-500 ${isFlowActive ? 'text-purple-400' : 'text-gray-500'}`} />
              <div className={`absolute -bottom-2 -right-2 p-1.5 rounded-full bg-gray-900 border transition-colors duration-300 ${isFlowActive ? 'border-green-500/50' : 'border-gray-700'}`}>
                <FaLock size={12} className={`transition-colors duration-500 ${isFlowActive ? 'text-green-400' : 'text-gray-600'}`} />
              </div>
            </div>
            <span className={`mt-6 font-semibold transition-colors duration-300 delay-100 ${isFlowActive ? 'text-purple-100' : 'text-gray-400'}`}>
              L7 Reverse Proxy
            </span>
            <span className="text-xs text-gray-500 mt-1">SSL Termination & Routing</span>
          </div>

          {/* Connection Line 2 (Desktop) */}
          <div className="hidden md:block absolute top-[40%] left-[50%] w-[25%] h-1 -translate-y-1/2 overflow-hidden rounded-full z-0">
            <div className="w-full h-full bg-gray-800" />
            <div className={`
              absolute inset-0 h-full bg-linear-to-r from-purple-500 to-green-500 
              transition-all duration-700 delay-300 origin-left
              ${isFlowActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}
            `} />
            {isFlowActive && (
              <div className="absolute top-1/2 left-1/4 w-3 h-3 rounded-full bg-white shadow-[0_0_15px_white] -translate-y-1/2 animate-[ping_1.5s_linear_infinite_0.5s]" />
            )}
          </div>

          {/* Node 3: Multi-tenant space */}
          <div className="flex flex-col gap-4 relative z-20">
            {/* Connecting bracket for the containers */}
            <div className={`
              absolute -left-10 top-1/2 w-6 h-36 border-l-2 border-y-2 border-dashed rounded-l-xl -translate-y-1/2 z-0
              transition-colors duration-500 delay-300
              ${isFlowActive ? 'border-green-500/50' : 'border-gray-700'}
            `} />

            {/* Active User Container */}
            <div className={`
              flex items-center gap-4 p-4 rounded-xl relative z-10
              transition-all duration-500 delay-400
              ${isFlowActive ? 'bg-green-500/10 border border-green-500/50 shadow-[0_0_30px_rgba(34,197,94,0.2)] -translate-x-2' : 'bg-white/5 border border-white/5'}
            `}>
              <SiNextdotjs size={24} className={`transition-colors duration-500 ${isFlowActive ? 'text-white' : 'text-gray-500'}`} />
              <div className="flex-1">
                <div className={`text-sm font-semibold transition-colors duration-300 ${isFlowActive ? 'text-green-50' : 'text-gray-400'}`}>User A (Next.js)</div>
                <div className={`text-xs transition-colors duration-300 ${isFlowActive ? 'text-green-400' : 'text-gray-600'}`}>Live Container</div>
              </div>
            </div>

            {/* Inactive Container 1 */}
            <div className={`
              flex items-center gap-4 p-4 rounded-xl relative z-10 bg-white/5 border border-white/5 
              transition-opacity duration-300 ${isFlowActive ? 'opacity-40' : 'opacity-100'}
            `}>
              <SiReact size={24} className="text-gray-500" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-gray-500">User B (React)</div>
                <div className="text-xs text-gray-600">Isolated</div>
              </div>
            </div>

            {/* Inactive Container 2 */}
            <div className={`
              flex items-center gap-4 p-4 rounded-xl relative z-10 bg-white/5 border border-white/5 
              transition-opacity duration-300 ${isFlowActive ? 'opacity-40' : 'opacity-100'}
             `}>
              <SiVite size={24} className="text-gray-500" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-gray-500">User C (Vite)</div>
                <div className="text-xs text-gray-600">Isolated</div>
              </div>
            </div>
          </div>
        </div>

        {/* Database Section */}
        <div className="mt-16 pt-8 border-t border-gray-800 relative z-20">
          {/* Security line showing bypass */}
          <div className={`
             absolute left-1/2 top-0 w-1 h-12 -translate-x-1/2 -translate-y-full border-l-2 border-dashed
             transition-colors duration-500
             ${isFlowActive ? 'border-orange-500/30' : 'border-gray-800'}
           `} />

          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-500 uppercase tracking-widest mb-4 font-bold">Isolated Persistent Storage</span>
            <div className={`
                flex items-center gap-3 px-8 py-4 rounded-2xl
                transition-all duration-500 border border-white/5
                ${isFlowActive ? 'bg-orange-500/5 shadow-[0_0_20px_rgba(249,115,22,0.1)] border-orange-500/30' : 'bg-gray-900/50'}
              `}>
              <FaDatabase size={20} className={`transition-colors duration-500 ${isFlowActive ? 'text-orange-400' : 'text-gray-600'}`} />
              <span className={`text-sm font-medium transition-colors duration-300 ${isFlowActive ? 'text-orange-100' : 'text-gray-400'}`}>Encrypted User Volumes</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
