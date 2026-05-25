import React from 'react';
import { SiMongodb, SiExpress, SiReact, SiNodedotjs, SiNextdotjs, SiGo, SiVite } from 'react-icons/si';

const stacks = [
  {
    name: 'MERN Stack',
    icon: (
      <div className="flex space-x-2 items-center">
        <SiMongodb size={28} />
        <SiExpress size={28} />
        <SiReact size={28} />
        <SiNodedotjs size={28} />
      </div>
    ),
    hoverStyles: 'group-hover:text-green-400 group-hover:border-green-400/50 group-hover:bg-green-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(74,222,128,0.3)]'
  },
  {
    name: 'Next.js 15',
    icon: <SiNextdotjs size={48} />,
    hoverStyles: 'group-hover:text-white group-hover:border-white/50 group-hover:bg-white/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]'
  },
  {
    name: 'Go Backend',
    icon: <SiGo size={48} />,
    hoverStyles: 'group-hover:text-cyan-400 group-hover:border-cyan-400/50 group-hover:bg-cyan-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(34,211,238,0.3)]'
  },
  {
    name: 'React SPA',
    icon: <SiReact size={48} />,
    hoverStyles: 'group-hover:text-blue-400 group-hover:border-blue-400/50 group-hover:bg-blue-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(96,165,250,0.3)]'
  },
  {
    name: 'Vite App',
    icon: <SiVite size={48} />,
    hoverStyles: 'group-hover:text-purple-400 group-hover:border-purple-400/50 group-hover:bg-purple-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(192,132,252,0.3)]'
  },
];

export default function StackSupportGrid() {
  return (
    <section className="py-24 px-4 max-w-6xl mx-auto relative z-10">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 mb-6 tracking-tight">
          Supported Out-of-the-Box
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Deploy your favorite stacks with zero configuration. Just connect your repository and we&apos;ll handle the rest.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {stacks.map((stack, idx) => (
          <div
            key={idx}
            className={`
              group relative flex flex-col items-center justify-center p-8 rounded-2xl
              bg-white/5 border border-white/10 backdrop-blur-md
              transition-all duration-500 ease-out cursor-pointer
              hover:-translate-y-2
              ${stack.hoverStyles}
              ${stack.glowStyles}
            `}
          >
            <div className={`
              text-gray-500 transition-all duration-500
              group-hover:scale-110 drop-shadow-lg
            `}>
              {stack.icon}
            </div>
            <span className="mt-6 font-semibold text-sm text-gray-400 group-hover:text-current transition-colors duration-300">
              {stack.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
