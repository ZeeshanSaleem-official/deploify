"use client";

import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import {
   FaBook,
   FaRocket,
   FaServer,
   FaGlobe,
   FaLock,
   FaTerminal,
   FaSearch,
   FaBars,
   FaTimes,
   FaChevronRight
} from "react-icons/fa";

// --- Dummy Data for Documentation ---
const navigation = [
   {
      category: "Getting Started",
      items: [
         { id: "introduction", title: "Introduction", icon: <FaBook /> },
         { id: "quickstart", title: "Quickstart", icon: <FaRocket /> },
      ]
   },
   {
      category: "Core Concepts",
      items: [
         { id: "deployments", title: "Deployments", icon: <FaServer /> },
         { id: "monorepos", title: "Monorepos", icon: <FaTerminal /> },
      ]
   },
   {
      category: "Platform",
      items: [
         { id: "custom-domains", title: "Custom Domains", icon: <FaGlobe /> },
         { id: "environment-variables", title: "Environment Variables", icon: <FaLock /> },
      ]
   }
];

// --- Content Components ---
const IntroductionContent = () => (
   <div className="space-y-6">
      <h1 className="text-4xl font-extrabold text-white mb-4">Introduction to Deploify</h1>
      <p className="text-zinc-400 text-lg leading-relaxed">
         Deploify is a modern Platform as a Service (PaaS) designed to simplify the deployment of full-stack web applications, APIs, and static sites. We handle the infrastructure, CI/CD, and scaling, so you can focus on writing code.
      </p>

      <div className="h-px w-full bg-linear-to-r from-transparent via-white/10 to-transparent my-8" />

      <h2 className="text-2xl font-bold text-white mt-8 mb-4">How it works</h2>
      <p className="text-zinc-400 leading-relaxed mb-4">
         When you connect your GitHub, GitLab, or Bitbucket repository to Deploify, we automatically analyze your codebase to detect the frameworks and tools you are using.
      </p>
      <ul className="space-y-4 my-6">
         {[
            "Push your code to your repository branch.",
            "Deploify detects the changes via webhook.",
            "A secure, isolated build container compiles your application.",
            "Your app is deployed to our global edge network with zero downtime."
         ].map((step, idx) => (
            <li key={idx} className="flex items-start gap-3 text-zinc-300">
               <div className="mt-1 min-w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold border border-purple-500/30">
                  {idx + 1}
               </div>
               {step}
            </li>
         ))}
      </ul>

      <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 text-blue-200 text-sm mt-8 flex items-start gap-3">
         <FaBook className="mt-1 text-blue-400 shrink-0" />
         <div>
            <strong className="block text-blue-300 mb-1">Architecture Tip</strong>
            Deploify supports monorepos out of the box. If you have a Next.js frontend and a Go backend in the same repository, they will be built and deployed as independent services simultaneously.
         </div>
      </div>
   </div>
);

const QuickstartContent = () => (
   <div className="space-y-6">
      <h1 className="text-4xl font-extrabold text-white mb-4">Quickstart Guide</h1>
      <p className="text-zinc-400 text-lg leading-relaxed">
         Get your first application running on Deploify in under 3 minutes.
      </p>

      <h3 className="text-xl font-semibold text-white mt-8 mb-3">1. Connect Your Repository</h3>
      <p className="text-zinc-400 leading-relaxed mb-4">
         Log in to your dashboard and click &quot;New Project&quot;. Authenticate with your preferred Git provider.
      </p>

      <div className="relative group">
         <div className="absolute inset-0 bg-linear-to-r from-purple-500 to-blue-500 rounded-lg blur opacity-20 group-hover:opacity-30 transition duration-500"></div>
         <div className="relative bg-[#121214] border border-white/10 rounded-lg p-5 font-mono text-sm">
            <div className="flex gap-2 mb-3 border-b border-white/5 pb-3">
               <div className="w-3 h-3 rounded-full bg-red-500"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
               <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="text-zinc-300">
               <span className="text-purple-400">~/projects</span> $ git commit -m &quot;initial commit&quot;
               <br />
               <span className="text-purple-400">~/projects</span> $ git push origin main
            </div>
         </div>
      </div>

      <h3 className="text-xl font-semibold text-white mt-8 mb-3">2. Configure Framework</h3>
      <p className="text-zinc-400 leading-relaxed mb-4">
         Deploify will automatically detect your framework (e.g., Next.js, Go, Python). Review the build and start commands, add any required environment variables, and click Deploy.
      </p>
   </div>
);

const DeploymentsContent = () => (
   <div className="space-y-6">
      <h1 className="text-4xl font-extrabold text-white mb-4">Deployments</h1>
      <p className="text-zinc-400 text-lg leading-relaxed">
         Understand how Deploify builds and serves your applications.
      </p>

      <h2 className="text-2xl font-bold text-white mt-8 mb-4">Deployment Lifecycle</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
         {[
            { title: "Queued", desc: "Job is waiting for an available build container." },
            { title: "Cloning", desc: "Pulling the latest code from your Git provider." },
            { title: "Building", desc: "Installing dependencies and compiling code." },
            { title: "Deploying", desc: "Starting the process and routing traffic." }
         ].map((stage, i) => (
            <div key={i} className="p-4 rounded-xl border border-white/5 bg-white/20 hover:bg-white/4 transition-colors">
               <h4 className="text-white font-semibold mb-1 flex items-center gap-2">
                  <span className="text-purple-400 text-sm">0{i + 1}.</span> {stage.title}
               </h4>
               <p className="text-zinc-500 text-sm">{stage.desc}</p>
            </div>
         ))}
      </div>
   </div>
);

const PlaceholderContent = ({ title }: { title: string }) => (
   <div className="space-y-6">
      <h1 className="text-4xl font-extrabold text-white mb-4">{title}</h1>
      <p className="text-zinc-400 text-lg leading-relaxed">
         Detailed documentation for {title.toLowerCase()} is currently being written. Check back soon for comprehensive guides and API references.
      </p>
      <div className="h-64 border border-dashed border-white/10 rounded-2xl flex items-center justify-center text-zinc-600 mt-8">
         Content coming soon
      </div>
   </div>
);

// --- Main Page Component ---
export default function DocsPage() {
   const [activeId, setActiveId] = useState("introduction");
   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

   const contentRef = useRef<HTMLDivElement>(null);
   const sidebarRef = useRef<HTMLDivElement>(null);

   // Simple animation on content change
   useEffect(() => {
      if (contentRef.current) {
         gsap.fromTo(
            contentRef.current,
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
         );
      }
   }, [activeId]);

   // Sidebar entry animation
   useEffect(() => {
      if (sidebarRef.current) {
         gsap.fromTo(
            sidebarRef.current,
            { x: -50, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
         );
      }
   }, []);

   const renderContent = () => {
      switch (activeId) {
         case "introduction": return <IntroductionContent />;
         case "quickstart": return <QuickstartContent />;
         case "deployments": return <DeploymentsContent />;
         default:
            const title = navigation.flatMap(c => c.items).find(i => i.id === activeId)?.title || "Documentation";
            return <PlaceholderContent title={title} />;
      }
   };

   return (
      <div className="min-h-screen bg-[#09090b] text-zinc-300 selection:bg-purple-500/30 flex flex-col md:flex-row font-sans">

         {/* Mobile Header */}
         <div className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-2 text-white font-bold text-xl">
               <div className="w-8 h-8 rounded-lg bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                  <FaBook className="text-sm" />
               </div>
               Docs
            </div>
            <button
               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
               className="p-2 text-zinc-400 hover:text-white transition"
            >
               {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>
         </div>

         {/* Sidebar Navigation */}
         <aside
            ref={sidebarRef}
            className={`
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          fixed md:sticky top-[73px] md:top-0 left-0 h-[calc(100vh-73px)] md:h-screen w-full md:w-72 
          bg-[#09090b] md:bg-transparent border-r border-white/5 
          overflow-y-auto transition-transform duration-300 ease-in-out z-40
          shrink-0
        `}
         >
            <div className="p-6">
               {/* Logo - Desktop Only */}
               <div className="hidden md:flex items-center gap-3 text-white font-bold text-2xl mb-10">
                  <div className="w-10 h-10 rounded-xl bg-linear-to-br from-purple-500 to-blue-600 p-px">
                     <div className="w-full h-full bg-[#09090b] rounded-[11px] flex items-center justify-center">
                        <FaBook className="text-lg text-transparent bg-clip-text bg-linear-to-br from-purple-400 to-blue-400" />
                     </div>
                  </div>
                  Deploify Docs
               </div>

               {/* Search Bar */}
               <div className="relative mb-8 group">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-purple-400 transition-colors" />
                  <input
                     type="text"
                     placeholder="Search documentation..."
                     className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-zinc-500 border border-white/10 rounded px-1.5 py-0.5 font-mono">
                     Ctrl K
                  </div>
               </div>

               {/* Nav Links */}
               <nav className="space-y-8">
                  {navigation.map((group, idx) => (
                     <div key={idx}>
                        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 px-2">
                           {group.category}
                        </h4>
                        <ul className="space-y-1">
                           {group.items.map((item) => {
                              const isActive = activeId === item.id;
                              return (
                                 <li key={item.id}>
                                    <button
                                       onClick={() => {
                                          setActiveId(item.id);
                                          setMobileMenuOpen(false);
                                       }}
                                       className={`
                            w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                            ${isActive
                                             ? 'bg-purple-500/10 text-purple-400'
                                             : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                                          }
                          `}
                                    >
                                       <span className={`${isActive ? 'opacity-100' : 'opacity-70'}`}>
                                          {item.icon}
                                       </span>
                                       {item.title}
                                    </button>
                                 </li>
                              );
                           })}
                        </ul>
                     </div>
                  ))}
               </nav>
            </div>
         </aside>

         {/* Main Content Area */}
         <main className="flex-1 min-w-0 px-6 py-12 md:py-20 lg:px-16 xl:px-24">

            {/* Subtle Background Elements */}
            <div className="fixed top-0 right-0 -z-10 w-[800px] h-[600px] opacity-20 pointer-events-none">
               <div className="absolute top-[-100px] right-[-100px] w-full h-full bg-purple-900/30 blur-[150px] rounded-full mix-blend-screen" />
            </div>

            <div className="max-w-3xl mx-auto" ref={contentRef}>
               {/* Breadcrumbs */}
               <div className="flex items-center gap-2 text-sm text-zinc-500 mb-8 font-medium">
                  <span>Docs</span>
                  <FaChevronRight className="text-[10px] opacity-50" />
                  <span>{navigation.find(g => g.items.some(i => i.id === activeId))?.category}</span>
                  <FaChevronRight className="text-[10px] opacity-50" />
                  <span className="text-purple-400">
                     {navigation.flatMap(g => g.items).find(i => i.id === activeId)?.title}
                  </span>
               </div>

               {renderContent()}

               {/* Next/Prev Pagination */}
               <div className="mt-24 pt-8 border-t border-white/10 flex items-center justify-between">
                  <button className="flex flex-col gap-1 items-start group">
                     <span className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">Previous</span>
                     <span className="text-sm font-medium text-zinc-300 group-hover:text-purple-400 transition-colors">Getting Started</span>
                  </button>
                  <button className="flex flex-col gap-1 items-end group">
                     <span className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">Next</span>
                     <span className="text-sm font-medium text-zinc-300 group-hover:text-purple-400 transition-colors">Quickstart Guide</span>
                  </button>
               </div>
            </div>
         </main>

         {/* Right Sidebar (Table of Contents - Desktop Only) */}
         <aside className="hidden xl:block w-64 shrink-0 pt-20 pr-8">
            <div className="sticky top-20">
               <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">On this page</h4>
               <ul className="space-y-3 border-l border-white/10 pl-4 text-sm">
                  <li>
                     <a href="#" className="text-purple-400 font-medium block">Overview</a>
                  </li>
                  <li>
                     <a href="#" className="text-zinc-500 hover:text-white transition-colors block">How it works</a>
                  </li>
                  <li>
                     <a href="#" className="text-zinc-500 hover:text-white transition-colors block">Architecture</a>
                  </li>
                  <li>
                     <a href="#" className="text-zinc-500 hover:text-white transition-colors block">Next Steps</a>
                  </li>
               </ul>
            </div>
         </aside>

      </div>
   );
}
