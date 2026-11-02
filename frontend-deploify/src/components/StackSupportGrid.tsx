"use client";

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  SiExpress,
  SiReact,
  SiNodedotjs,
  SiNextdotjs,
  SiGo,
  SiVite,
  SiRubyonrails,
  SiPhp,
  SiPython,
  SiFlask,
  SiDjango,
  SiLaravel,
  SiVuedotjs,
  SiNestjs,
  SiAngular,
  SiFastify
} from 'react-icons/si';

const stacks = [
  {
    name: 'Next.js 15',
    icon: <SiNextdotjs size={36} className="text-white" />,
    hoverStyles: 'group-hover:border-white/50 group-hover:bg-white/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]'
  },
  {
    name: 'Go Backend',
    icon: <SiGo size={36} className="text-cyan-400" />,
    hoverStyles: 'group-hover:border-cyan-400/50 group-hover:bg-cyan-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(34,211,238,0.3)]'
  },
  {
    name: 'React SPA',
    icon: <SiReact size={36} className="text-blue-400" />,
    hoverStyles: 'group-hover:border-blue-400/50 group-hover:bg-blue-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(96,165,250,0.3)]'
  },
  {
    name: 'Vite App',
    icon: <SiVite size={36} className="text-purple-400" />,
    hoverStyles: 'group-hover:border-purple-400/50 group-hover:bg-purple-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(192,132,252,0.3)]'
  },
  {
    name: 'Express.js',
    icon: <SiExpress size={36} className="text-gray-300" />,
    hoverStyles: 'group-hover:border-gray-300/50 group-hover:bg-gray-300/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(209,213,219,0.3)]'
  },
  {
    name: 'Ruby on Rails',
    icon: <SiRubyonrails size={36} className="text-red-500" />,
    hoverStyles: 'group-hover:border-red-500/50 group-hover:bg-red-500/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(239,68,68,0.3)]'
  },
  {
    name: 'PHP',
    icon: <SiPhp size={36} className="text-indigo-400" />,
    hoverStyles: 'group-hover:border-indigo-400/50 group-hover:bg-indigo-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(129,140,248,0.3)]'
  },
  {
    name: 'Python',
    icon: <SiPython size={36} className="text-yellow-400" />,
    hoverStyles: 'group-hover:border-yellow-400/50 group-hover:bg-yellow-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(250,204,21,0.3)]'
  },
  {
    name: 'Flask',
    icon: <SiFlask size={36} className="text-white" />,
    hoverStyles: 'group-hover:border-white/50 group-hover:bg-white/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]'
  },
  {
    name: 'Django',
    icon: <SiDjango size={36} className="text-green-600" />,
    hoverStyles: 'group-hover:border-green-600/50 group-hover:bg-green-600/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(22,163,74,0.3)]'
  },
  {
    name: 'Laravel',
    icon: <SiLaravel size={36} className="text-red-600" />,
    hoverStyles: 'group-hover:border-red-600/50 group-hover:bg-red-600/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(220,38,38,0.3)]'
  },
  {
    name: 'Vue.js',
    icon: <SiVuedotjs size={36} className="text-emerald-400" />,
    hoverStyles: 'group-hover:border-emerald-400/50 group-hover:bg-emerald-400/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(52,211,153,0.3)]'
  },
  {
    name: 'NestJS',
    icon: <SiNestjs size={36} className="text-red-500" />,
    hoverStyles: 'group-hover:border-red-500/50 group-hover:bg-red-500/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(239,68,68,0.3)]'
  },
  {
    name: 'Angular',
    icon: <SiAngular size={36} className="text-red-600" />,
    hoverStyles: 'group-hover:border-red-600/50 group-hover:bg-red-600/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(220,38,38,0.3)]'
  },
  {
    name: 'Node.js',
    icon: <SiNodedotjs size={36} className="text-green-500" />,
    hoverStyles: 'group-hover:border-green-500/50 group-hover:bg-green-500/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(34,197,94,0.3)]'
  },
  {
    name: 'Fastify',
    icon: <SiFastify size={36} className="text-white" />,
    hoverStyles: 'group-hover:border-white/50 group-hover:bg-white/5',
    glowStyles: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]'
  },
];

gsap.registerPlugin(ScrollTrigger);

export default function StackSupportGrid() {
  const containerRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.stack-box',
        { scale: 0.8, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      gsap.to('.stack-box', {
        y: -15,
        duration: 1.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        stagger: {
          each: 0.15,
          from: 'random'
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-24 px-4 max-w-6xl mx-auto relative z-10">
      <div className="text-center mb-16">
        <h2
          style={{ fontFamily: "var(--font-serif), serif" }}
          className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
        >
          Supported <br /> <span className="italic font-normal">Out-of-the-Box</span>
        </h2>
        <p className="mx-auto max-w-lg text-base leading-relaxed text-neutral-400">
          Deploy your favorite stacks with zero configuration. Just connect your repository and we&apos;ll handle the rest.
        </p>
      </div>

      <div ref={gridRef} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {stacks.map((stack, idx) => (
          <div
            key={idx}
            className={`
              stack-box opacity-0 group relative flex flex-col items-center justify-center p-8 rounded-xl
              bg-white/5 border border-white/10 backdrop-blur-md
              transition-all duration-500 ease-out cursor-pointer
              ${stack.hoverStyles}
              ${stack.glowStyles}
            `}
          >
            <div className={`
              transition-all duration-500
              group-hover:scale-110 drop-shadow-lg
            `}>
              {stack.icon}
            </div>
            <span className="mt-3 font-medium text-[13px] text-gray-300 group-hover:text-white transition-colors duration-300">
              {stack.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
