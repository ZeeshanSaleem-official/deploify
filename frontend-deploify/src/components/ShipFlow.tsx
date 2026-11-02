import React from 'react';
import { FaGithub, FaCog, FaRocket, FaGitlab, FaBitbucket } from 'react-icons/fa';

const steps = [
  {
    id: 1,
    title: 'Connect Repository',
    description: 'Link your repository with a single click using our seamless OAuth integration.',
    icon: (
      <div className="flex -space-x-3">
        <div className="w-12 h-12 rounded-full bg-neutral-900 border-[3px] border-black flex items-center justify-center z-30 shadow-lg transition-transform group-hover:scale-110">
          <FaGithub size={22} className="text-white" />
        </div>
        <div className="w-12 h-12 rounded-full bg-neutral-900 border-[3px] border-black flex items-center justify-center z-20 shadow-lg transition-transform group-hover:scale-110 group-hover:-translate-y-2">
          <FaGitlab size={22} className="text-orange-500" />
        </div>
        <div className="w-12 h-12 rounded-full bg-neutral-900 border-[3px] border-black flex items-center justify-center z-10 shadow-lg transition-transform group-hover:scale-110 group-hover:translate-y-2">
          <FaBitbucket size={22} className="text-blue-500" />
        </div>
      </div>
    ),
    color: 'text-white',
    bg: 'bg-white/5',
    border: 'border-white/10',
    glow: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]'
  },
  {
    id: 2,
    title: 'Auto-Build Triggered',
    description: 'We automatically detect your stack and build your application instantly.',
    icon: <FaCog size={36} className="group-hover:animate-[spin_4s_linear_infinite]" />,
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    glow: 'group-hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]'
  },
  {
    id: 3,
    title: 'Live URL Deployed',
    description: 'Your app is live and scaled globally with a secure HTTPS URL.',
    icon: <FaRocket size={36} className="group-hover:-translate-y-1.5 group-hover:translate-x-1.5 transition-transform duration-300" />,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    glow: 'group-hover:shadow-[0_0_30px_rgba(16,185,129,0.3)]'
  }
];

export default function ShipFlow() {
  return (
    <section className="py-24 px-4 max-w-6xl mx-auto relative z-10">
      <div className="text-center mb-20">
        <h2
          style={{ fontFamily: "var(--font-serif), serif" }}
          className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
        >
          Ship in <br /> <span className="italic font-normal">3 Simple Steps</span>
        </h2>
        <p className="mx-auto max-w-lg text-base leading-relaxed text-neutral-400">
          From repository to a live global URL in minutes. No complex configuration required.
        </p>
      </div>

      <div className="relative">
        {/* Connecting Line for Desktop */}
        <div className="hidden md:block absolute top-12 left-24 right-24 h-0.5 bg-linear-to-r from-transparent via-gray-700 to-transparent z-0" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
          {steps.map((step, idx) => (
            <div key={idx} className="flex flex-col items-center text-center group cursor-pointer">
              <div className={`
                w-24 h-24 rounded-full flex items-center justify-center mb-8
                ${step.bg} ${step.border} border border-solid backdrop-blur-md
                transition-all duration-500 group-hover:scale-110 ${step.glow}
              `}>
                <div className={`${step.color} transition-colors duration-300`}>
                  {step.icon}
                </div>
              </div>

              <div className="relative">
                <div className="absolute -top-14 left-1/2 -translate-x-1/2 text-7xl font-black text-white/15 select-none -z-10 transition-all duration-300 group-hover:text-white/20">
                  {step.id}
                </div>
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-gray-200 transition-colors">{step.title}</h3>
                <p className="text-neutral-400 text-sm leading-relaxed px-4">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
