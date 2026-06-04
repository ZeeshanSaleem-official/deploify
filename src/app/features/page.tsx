"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
   FaGithub,
   FaGitlab,
   FaBitbucket,
   FaServer,
   FaLock,
   FaGlobe,
   FaTerminal,
   FaProjectDiagram,
   FaRocket,
   FaShieldAlt
} from "react-icons/fa";
import { SiNextdotjs, SiVite, SiGo, SiPython } from "react-icons/si";
import Header from "@/components/Header";
import Link from "next/link";
import Footer from "@/components/Footer";
import DatabaseProvisioningSection from "@/components/DatabaseProvisioningSection";

// Register ScrollTrigger
if (typeof window !== "undefined") {
   gsap.registerPlugin(ScrollTrigger);
}

const features = [
   {
      title: "Seamless Git Integration",
      description: "Connect your GitHub, GitLab, or Bitbucket accounts to deploy instantly on every push. We handle the webhooks automatically.",
      icon: (
         <div className="flex -space-x-1.5">
            <div className="w-5 h-5 rounded-full bg-[#1e1e20] flex items-center justify-center border border-[#121214] z-30 shadow-md text-[10px]"><FaGithub /></div>
            <div className="w-5 h-5 rounded-full bg-[#1e1e20] flex items-center justify-center border border-[#121214] z-20 shadow-md text-[10px]"><FaGitlab className="text-orange-500" /></div>
            <div className="w-5 h-5 rounded-full bg-[#1e1e20] flex items-center justify-center border border-[#121214] z-10 shadow-md text-[10px]"><FaBitbucket className="text-blue-500" /></div>
         </div>
      ),
      color: "from-blue-500 to-cyan-400"
   },
   {
      title: "Smart Monorepo Support",
      description: "Got a frontend and an API in the same repository? Deploify automatically detects your project structure and deploys independent services.",
      icon: <FaProjectDiagram className="text-2xl" />,
      color: "from-purple-500 to-pink-500"
   },
   {
      title: "Zero-Config Deployments",
      description: "We automatically detect your framework. Whether it's Next.js, Vite, Go, Python, or Node.js, we configure the build steps for you.",
      icon: (
         <div className="grid grid-cols-2 gap-1 opacity-90 p-0.5">
            <SiNextdotjs className="text-xs" />
            <SiVite className="text-xs text-purple-400" />
            <SiGo className="text-xs text-cyan-400" />
            <SiPython className="text-xs text-yellow-400" />
         </div>
      ),
      color: "from-emerald-400 to-teal-500"
   },
   {
      title: "Real-time Build Logs",
      description: "Watch your code build and deploy in real-time with our high-performance SSE streaming logs right from your dashboard.",
      icon: <FaTerminal className="text-2xl" />,
      color: "from-orange-400 to-red-500"
   },
   {
      title: "Custom Domains & Auto SSL",
      description: "Bring your own domains. We automatically provision and renew Let's Encrypt SSL certificates for all your active services.",
      icon: <FaGlobe className="text-2xl" />,
      color: "from-indigo-400 to-blue-600"
   },
   {
      title: "Secure Environment Secrets",
      description: "Manage encrypted environment variables per-service or globally across your entire project with a beautiful UI.",
      icon: <FaLock className="text-2xl" />,
      color: "from-yellow-400 to-amber-500"
   }
];

export default function FeaturesPage() {
   const heroRef = useRef<HTMLDivElement>(null);
   const gridRef = useRef<HTMLDivElement>(null);
   const featureCardsRef = useRef<(HTMLDivElement | null)[]>([]);

   useEffect(() => {
      const ctx = gsap.context(() => {
         // Hero Animation
         gsap.fromTo(
            ".hero-text",
            { opacity: 0, y: 50 },
            { opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: "power3.out" }
         );

         // Grid Animation
         featureCardsRef.current.forEach((card) => {
            if (!card) return;
            gsap.fromTo(
               card,
               { opacity: 0, y: 50, scale: 0.95 },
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

         // Floating server animation
         gsap.to(".floating-server", {
            y: -15,
            duration: 2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
         });
      }, heroRef);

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
         <main className="min-h-screen text-white overflow-hidden selection:bg-purple-500/30">

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-24" ref={heroRef}>
               {/* Hero Section */}
               <div className="text-center max-w-3xl mx-auto mb-24">
                  <div className="hero-text inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-purple-300 mb-8 backdrop-blur-md">
                     <FaRocket className="text-purple-400" />
                     Everything you need to ship faster
                  </div>
                  <h1 className="hero-text text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                     Deploy with
                     <p
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
                     >
                        <span className="italic font-normal">Confidence</span>
                     </p>
                  </h1>
                  <p className="hero-text text-lg md:text-xl text-neutral-400 leading-relaxed">
                     Deploify turns your Git repository into a live URL in seconds. Built for scale, optimized for developer experience, and packed with production-ready features.
                  </p>
               </div>

               {/* Floating Server Showcase */}
               <div className="hero-text relative w-full max-w-4xl mx-auto mb-32 p-1 rounded-2xl bg-linear-to-br from-white/10 to-transparent">
                  <div className="relative bg-[#09090b]/80 backdrop-blur-xl border border-white/10 rounded-xl p-8 overflow-hidden">
                     <div className="absolute top-0 right-0 p-4 opacity-10 floating-server">
                        <FaServer className="text-9xl text-white" />
                     </div>
                     <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <FaShieldAlt /> Enterprise-Grade Infrastructure
                     </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                        <div className="bg-white/5 border border-white/10 rounded-lg p-5">
                           <div className="text-zinc-400 text-sm mb-1">Deployment Status</div>
                           <div className="text-emerald-400 font-semibold flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Active & Serving
                           </div>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-5">
                           <div className="text-zinc-400 text-sm mb-1">Architecture</div>
                           <div className="text-white font-semibold">Microservices (Monorepo)</div>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-5">
                           <div className="text-zinc-400 text-sm mb-1">SSL Certificate</div>
                           <div className="text-white font-semibold">Managed Let&apos;s Encrypt</div>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-5">
                           <div className="text-zinc-400 text-sm mb-1">Environment Vars</div>
                           <div className="text-white font-semibold flex items-center gap-2">
                              <FaLock className="text-yellow-500 text-sm" /> AES-GCM Encrypted Secrets
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Features Grid */}
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" ref={gridRef}>
                  {features.map((feature, index) => (
                     <div
                        key={index}
                        ref={(el) => { featureCardsRef.current[index] = el; }}
                        className="group relative p-px rounded-2xl bg-linear-to-b from-white/10 to-transparent hover:from-white/20 transition-all duration-500"
                     >
                        <div className="absolute inset-0 bg-linear-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-2xl blur-md -z-10" />
                        <div className="relative h-full bg-[#121214] rounded-2xl p-8 border border-white/5 overflow-hidden">

                           <div className={`w-12 h-12 rounded-lg bg-linear-to-br ${feature.color} p-px mb-6 flex items-center justify-center transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                              <div className="w-full h-full bg-[#121214] rounded-[7px] flex items-center justify-center text-white">
                                 {feature.icon}
                              </div>
                           </div>

                           <h3 className="text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-linear-to-r group-hover:from-white group-hover:to-zinc-400 transition-colors">
                              {feature.title}
                           </h3>
                           <p className="text-neutral-400 leading-relaxed">
                              {feature.description}
                           </p>
                        </div>
                     </div>
                  ))}
               </div>

               <DatabaseProvisioningSection />

               {/* Call to action */}
               <div className="mt-15 text-center hero-text">
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to deploy?</h2>
                  <p className="text-neutral-400 mb-8 max-w-2xl mx-auto">
                     Join developers building the future. Connect your repository and watch your code go live in minutes.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                     <Link href="/register" className="px-8 py-4 rounded-full bg-white text-black font-semibold hover:scale-105 transition-transform duration-200">
                        Get Started for Free
                     </Link>
                     <Link href="/docs" className="px-8 py-4 rounded-full bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 transition-colors duration-200">
                        Read the Docs
                     </Link>
                  </div>
               </div>
            </div>
         </main>
         <Footer />
      </div>
   );
}
