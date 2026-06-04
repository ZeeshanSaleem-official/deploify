"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaHeart, FaBolt, FaShieldAlt, FaUsers, FaGlobe, FaCode } from "react-icons/fa";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import RenderEarth from "@/components/RenderEarth";

if (typeof window !== "undefined") {
   gsap.registerPlugin(ScrollTrigger);
}

const values = [
   {
      icon: <FaCode />,
      title: "Developer First",
      desc: "We build tools that we want to use ourselves. Our priority is creating an intuitive, frictionless experience that gets out of your way.",
      color: "from-blue-500 to-cyan-400"
   },
   {
      icon: <FaBolt />,
      title: "Performance Obsessed",
      desc: "Every millisecond counts. We engineer our infrastructure from the ground up to deliver the lowest latency possible globally.",
      color: "from-purple-500 to-pink-500"
   },
   {
      icon: <FaShieldAlt />,
      title: "Secure by Design",
      desc: "Security isn't an afterthought or an enterprise add-on. It is fundamentally built into every layer of our platform.",
      color: "from-emerald-400 to-teal-500"
   },
   {
      icon: <FaUsers />,
      title: "Community Driven",
      desc: "We actively listen to our users. Our roadmap is shaped by the real-world problems faced by developers and engineering teams.",
      color: "from-orange-400 to-red-500"
   }
];

export default function AboutPage() {
   const heroRef = useRef<HTMLDivElement>(null);
   const storyRef = useRef<HTMLDivElement>(null);
   const valuesRef = useRef<HTMLDivElement>(null);
   const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

   useEffect(() => {
      const ctx = gsap.context(() => {
         // Hero Animation
         gsap.fromTo(
            ".hero-elem",
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: "power3.out" }
         );

         // Story Section Animation
         if (storyRef.current) {
            gsap.fromTo(
               ".story-text",
               { opacity: 0, x: -30 },
               {
                  opacity: 1,
                  x: 0,
                  duration: 1,
                  stagger: 0.2,
                  ease: "power2.out",
                  scrollTrigger: {
                     trigger: storyRef.current,
                     start: "top 75%",
                  }
               }
            );
         }

         // Values Grid Animation
         cardsRef.current.forEach((card) => {
            if (!card) return;
            gsap.fromTo(
               card,
               { opacity: 0, y: 40, scale: 0.95 },
               {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.8,
                  ease: "power2.out",
                  scrollTrigger: {
                     trigger: card,
                     start: "top 85%",
                     toggleActions: "play none none reverse",
                  },
               }
            );
         });

         // Floating globe animation
         gsap.to(".floating-globe", {
            y: -20,
            rotation: 5,
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
         });

      });

      return () => ctx.revert();
   }, []);

   return (
      <div
         style={{
            backgroundImage: "url(/bg-hero.webp)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed"
         }}>
         <Header />

         <main className="min-h-screen text-white overflow-hidden selection:bg-purple-500/30 pb-24">

            {/* Hero Section */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20" ref={heroRef}>
               <div className="text-center max-w-4xl mx-auto">
                  <div className="hero-elem inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-purple-300 mb-8 backdrop-blur-md">
                     <FaHeart className="text-pink-500" />
                     Built by developers, for developers
                  </div>
                  <h1 className="hero-elem text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                     Empowering teams
                     <p
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
                     >
                        <span className="italic font-normal">to ship faster</span>
                     </p>
                  </h1>
                  <p className="hero-elem text-lg text-neutral-400 leading-relaxed max-w-xl mx-auto">
                     We believe that deploying software shouldn&apos;t be the hardest part of building it. Deploify exists to remove infrastructure friction from the creative process.
                  </p>
               </div>
            </div>

            {/* The Story Section */}
            <div className="relative z-10 max-w-6xl mx-auto px-6 py-24" ref={storyRef}>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="order-2 md:order-1 relative">
                     <RenderEarth />
                  </div>

                  <div className="order-1 md:order-2">
                     <h2 className="story-text text-sm font-bold text-purple-400 uppercase tracking-widest mb-4">Our Story</h2>
                     <h3 className="story-text text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
                        From deployment nightmares to zero-config magic.
                     </h3>
                     <div className="story-text space-y-4 text-neutral-400 text-lg leading-relaxed">
                        <p>
                           Deploify started with a simple frustration: configuring CI/CD pipelines, managing Dockerfiles, and provisioning SSL certificates was taking time away from actually writing code.
                        </p>
                        <p>
                           We realized that modern frameworks like Next.js, Go, and Python have established patterns. Why should every developer have to reinvent the wheel for deployment?
                        </p>
                        <p>
                           We also noticed existing platforms like Vercel are entirely frontend-focused and lack native WebSocket support, while providers like Render struggle to properly support complex monorepos.
                        </p>
                        <p>
                           Deploify was built to bridge that gap. From zero-config deployments to integrated multi-tenant databases, we give you everything in one place. All you need is our platform. Full stop. That&apos;s exactly what the dot in the Deploify logo represents.
                        </p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Core Values Section */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 py-24" ref={valuesRef}>
               <div className="text-center mb-16">
                  <h2 className="hero-text text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                     Our Core
                     <span
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
                     >
                        <span className="italic font-normal">Values</span>
                     </span>
                  </h2>
                  <p className="text-lg text-neutral-400 max-w-2xl mx-auto">The principles that guide our engineering, design, and company culture.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {values.map((value, index) => (
                     <div
                        key={index}
                        ref={(el) => { cardsRef.current[index] = el; }}
                        className="group relative p-px rounded-2xl bg-linear-to-b from-white/10 to-transparent hover:from-white/20 transition-all duration-500"
                     >
                        <div className="absolute inset-0 bg-linear-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-2xl blur-md -z-10" />
                        <div className="relative h-full bg-[#121214] rounded-2xl p-8 md:p-10 border border-white/5 overflow-hidden flex flex-col md:flex-row gap-8 items-start">

                           {/* Icon Box */}
                           <div className={`shrink-0 w-16 h-16 rounded-xl bg-linear-to-br ${value.color} p-px flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                              <div className="w-full h-full bg-[#121214] rounded-[11px] flex items-center justify-center text-2xl text-white">
                                 {value.icon}
                              </div>
                           </div>

                           {/* Content */}
                           <div>
                              <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-linear-to-r group-hover:from-white group-hover:to-zinc-300 transition-colors">
                                 {value.title}
                              </h3>
                              <p className="text-neutral-400 text-lg leading-relaxed">
                                 {value.desc}
                              </p>
                           </div>

                        </div>
                     </div>
                  ))}
               </div>
            </div>

            {/* CTA Section */}
            <div className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center">
               <div className="p-px rounded-3xl ">
                  <div className="bg-[#09090b]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-12 md:p-20 relative overflow-hidden">
                     <h2 className="relative z-10 text-3xl md:text-5xl font-bold text-white mb-6">Join us on our mission</h2>
                     <p className="relative z-10 text-xl text-neutral-400 mb-10 max-w-2xl mx-auto">
                        Whether you want to deploy your next big idea or join our team to help build the future of the web, we&apos;d love to hear from you.
                     </p>
                     <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/register" className="px-8 py-4 rounded-full bg-white text-black font-semibold hover:scale-105 transition-transform duration-200">
                           Deploy Now
                        </Link>
                        <Link href="/contact" className="px-8 py-4 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-colors duration-200">
                           Contact Us
                        </Link>
                     </div>
                  </div>
               </div>
            </div>

         </main>
         <Footer />
      </div>
   );
}
