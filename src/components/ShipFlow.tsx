import React from 'react';
import { FaGithub, FaCog, FaRocket } from 'react-icons/fa';

const steps = [
  {
    id: 1,
    title: 'Connect GitHub',
    description: 'Link your repository with a single click using our seamless OAuth integration.',
    icon: <FaGithub size={32} />,
    color: 'text-white',
    bg: 'bg-white/10',
    border: 'border-white/20',
    glow: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]'
  },
  {
    id: 2,
    title: 'Auto-Build Triggered',
    description: 'We automatically detect your stack and build your application instantly.',
    icon: <FaCog size={32} className="group-hover:animate-[spin_4s_linear_infinite]" />,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    border: 'border-blue-400/20',
    glow: 'group-hover:shadow-[0_0_30px_rgba(96,165,250,0.3)]'
  },
  {
    id: 3,
    title: 'Live URL Deployed',
    description: 'Your app is live and scaled globally with a secure HTTPS URL.',
    icon: <FaRocket size={32} className="group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform duration-300" />,
    color: 'text-green-400',
    bg: 'bg-green-400/10',
    border: 'border-green-400/20',
    glow: 'group-hover:shadow-[0_0_30px_rgba(74,222,128,0.3)]'
  }
];

export default function ShipFlow() {
  return (
    <section className="py-24 px-4 max-w-6xl mx-auto relative z-10">
      <div className="text-center mb-20">
        <h2 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 mb-6 tracking-tight">
          Ship in 3 Simple Steps
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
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
                <div className="absolute -top-14 left-1/2 -translate-x-1/2 text-7xl font-black text-white/5 select-none -z-10 transition-all duration-300 group-hover:text-white/10">
                  {step.id}
                </div>
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-gray-200 transition-colors">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed px-4">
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
