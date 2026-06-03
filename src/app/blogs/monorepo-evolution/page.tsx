import React from "react";
import { FaArrowLeft, FaCalendar, FaClock } from "react-icons/fa";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import TableOfContents from "@/components/TableOfContents";
import Image from "next/image";

export default function MonorepoEvolutionBlog() {
   return (
      <div
         style={{
            backgroundImage: "url(/bg-hero.webp)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed"
         }}>
         <Header />

         <main className="min-h-screen text-white selection:bg-purple-500/30 pb-24">

            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-10 pb-32">
               {/* Back Button */}
               <Link
                  href="/blogs"
                  className="group mb-12 inline-flex items-center gap-2 rounded-full text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-all backdrop-blur-md"
               >
                  <FaArrowLeft className="text-xs transition-transform group-hover:-translate-x-1" />
                  Back to all articles
               </Link>

               <div className="flex flex-col lg:flex-row gap-16 items-start">
                  <div className="flex-1 w-full min-w-0 max-w-4xl">
                     {/* Header */}
                     <div className="mb-16 text-center">
                        <div className="inline-block px-3 py-1 mb-6 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs font-bold text-purple-400 uppercase tracking-wider">
                           Architecture
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-8 leading-tight tracking-tight">
                           The Evolution of Monorepos: Why Microservices Don&apos;t Mean Macro-Headaches
                        </h1>

                        <div className="flex flex-wrap items-center justify-center gap-6 text-zinc-400 text-sm font-medium">
                           <div className="flex items-center gap-2">
                              <div className="relative w-8 h-8 rounded-full p-px">
                                 <Image fill src="/profile_pic.webp" alt="Muhammad Ismail" className="absolute inset-0 w-full h-full rounded-full object-cover" />
                              </div>
                              <span className="text-white">Muhammad Ismail</span>
                           </div>
                           <div className="w-1 h-1 rounded-full bg-zinc-600"></div>
                           <div className="flex items-center gap-2">
                              <FaCalendar className="text-zinc-500" />
                              June 3, 2026
                           </div>
                           <div className="w-1 h-1 rounded-full bg-zinc-600"></div>
                           <div className="flex items-center gap-2">
                              <FaClock className="text-zinc-500" />
                              12 min read
                           </div>
                        </div>
                     </div>

                     {/* Hero Image */}
                     <div className="w-full aspect-video md:h-[500px] md:aspect-auto rounded-3xl mb-16 relative overflow-hidden border border-white/10 shadow-2xl shadow-purple-500/10 bg-[#121214]">
                        <Image fill src="https://res.cloudinary.com/drq4d1siw/image/upload/v1780475303/The_Evolution_of_Monorepos_gy0zkw.webp" alt="The Evolution of Monorepos" className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-[#09090b]/80"></div>
                     </div>

                     {/* Article Content */}
                     <article className="prose prose-invert prose-lg max-w-none space-y-8 text-lg text-zinc-300 leading-relaxed font-serif">
                        <p className="text-xl text-zinc-400 font-sans italic">
                           For years, the software engineering community has been locked in a philosophical battle: monoliths versus microservices. But in recent years, a third paradigm has emerged triumphant, taking the best of both worlds. The monorepo.
                        </p>

                        <h2 id="fragmentation" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">The Fragmentation Problem</h2>
                        <p>
                           To understand why monorepos have become the standard, we must first look at the problem they solve. When the industry aggressively shifted towards microservices in the mid-2010s, the default approach was &quot;polyrepo&quot;—one repository per service. If your application had a frontend, a user API, a billing API, and an email worker, you had four repositories.
                        </p>
                        <p>
                           Initially, this felt liberating. Teams could work independently, CI/CD pipelines were fast, and deployments were isolated. But as systems scaled from four services to forty, the polyrepo approach introduced a new class of macro-headaches: dependency hell.
                        </p>
                        <p>
                           Imagine a scenario where you update a core UI component in your shared design system repository. To get that update into production, you must bump the version in the design system, publish it to an internal package registry, go to the frontend repository, pull the new version, run the tests, and deploy. Now imagine updating a shared TypeScript interface that dictates the payload between three different APIs. The orchestration required to safely deploy these cascading changes often led to broken environments and integration nightmares.
                        </p>

                        <h2 id="return" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">The Return of the Monorepo</h2>
                        <p>
                           Tech giants like Google and Facebook have famously used massive monorepos for decades. However, tooling for the average developer was historically lacking. That changed with the advent of modern build systems like Nx, Turborepo, and Lerna.
                        </p>
                        <p>
                           A monorepo allows you to keep multiple isolated projects—your React frontend, your Go backend, your shared utility libraries—within a single Git repository. This single source of truth means that a single pull request can introduce a change to the database schema in the backend and update the corresponding UI in the frontend simultaneously. Atomic commits solve the dependency versioning crisis overnight.
                        </p>

                        <h2 id="deployment" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">The Deployment Challenge</h2>
                        <p>
                           While monorepos solve developer experience (DX) issues, they historically broke CI/CD pipelines. Standard CI systems are triggered by any push to the repository. In a monorepo, a typo fix in the `README.md` of the frontend could accidentally trigger a 20-minute Docker build and deployment of the backend API.
                        </p>
                        <p>
                           To solve this, build tools introduced dependency graph analysis. Tools like Turborepo can analyze the Git diff, construct a directed acyclic graph (DAG) of the workspace, and determine exactly which applications are affected by a commit. If you only touch the frontend, only the frontend builds. If you touch a shared UI component, only the applications that import that component are built.
                        </p>

                        <h2 id="paas" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">How Modern PaaS Handles Monorepos</h2>
                        <p>
                           Modern Platforms as a Service (PaaS), such as Deploify, have taken this a step further by natively integrating monorepo awareness into their deployment engines.
                        </p>
                        <p>
                           When you connect a monorepo to a next-generation PaaS, the platform automatically scans the directory tree. It identifies `package.json`, `go.mod`, or `requirements.txt` files scattered across different directories. It infers that `/apps/web` is a Next.js frontend and `/services/api` is a Go REST API.
                        </p>
                        <p>
                           Instead of forcing the developer to configure complex GitHub Actions with path-filtering rules, the PaaS automatically provisions distinct deployment pipelines for each detected service.
                           Furthermore, the PaaS understands the workspace structure. When a deployment is triggered, it automatically mounts the shared `/packages` directory so that the Next.js build step can successfully compile local dependencies without needing to publish them to NPM.
                        </p>

                        <h2 id="conclusion" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">Conclusion</h2>
                        <p>
                           The monorepo is no longer a luxury reserved for trillion-dollar tech companies. Thanks to profound advancements in build tooling and intelligent deployment platforms, managing a multi-service architecture inside a single repository is now the most efficient way to build software. It brings back the simplicity of the monolith while preserving the scalability of microservices.
                        </p>
                     </article>
                  </div>

                  <TableOfContents
                     accentColor="text-purple-400"
                     links={[
                        { id: "fragmentation", label: "The Fragmentation Problem" },
                        { id: "return", label: "The Return of the Monorepo" },
                        { id: "deployment", label: "The Deployment Challenge" },
                        { id: "paas", label: "How Modern PaaS Handles Monorepos" },
                        { id: "conclusion", label: "Conclusion" }
                     ]}
                  />
               </div>
            </div>
         </main>
         <Footer />
      </div>
   );
}
