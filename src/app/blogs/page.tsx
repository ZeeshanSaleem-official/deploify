"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaCalendar, FaClock, FaBookOpen } from "react-icons/fa";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import Image from "next/image";

if (typeof window !== "undefined") {
   gsap.registerPlugin(ScrollTrigger);
}

const blogs = [
   {
      id: "monorepo-evolution",
      title: "The Evolution of Monorepos: Why Microservices Don't Mean Macro-Headaches",
      excerpt: "Explore how monorepos transitioned from a controversial concept to the industry standard for managing complex microservice architectures, and how modern deployment engines handle them.",
      date: "June 3, 2026",
      readTime: "12 min read",
      author: "Alex Mercer",
      category: "Architecture",
      image: "https://res.cloudinary.com/drq4d1siw/image/upload/v1780475303/The_Evolution_of_Monorepos_gy0zkw.webp"
   },
   {
      id: "zero-downtime-deployments",
      title: "Mastering Zero-Downtime Deployments at the Edge",
      excerpt: "A deep dive into the mechanics of rolling updates, load balancers, container orchestration, and why developers shouldn't have to configure NGINX manually anymore.",
      date: "May 28, 2026",
      readTime: "15 min read",
      author: "Elena Rodriguez",
      category: "Infrastructure",
      image: "https://res.cloudinary.com/drq4d1siw/image/upload/v1780475303/Mastering_Zero-Downtime_Deployments_cvuuzu.webp"
   },
   {
      id: "end-of-env-files",
      title: "The End of the .env File: Modern Infrastructure Security",
      excerpt: "Why storing secrets in plain text files is a critical vulnerability, and how modern deployment engines use injected, encrypted-at-rest secrets to protect your data.",
      date: "April 15, 2026",
      readTime: "10 min read",
      author: "Marcus Chen",
      category: "Security",
      image: "https://res.cloudinary.com/drq4d1siw/image/upload/v1780475303/The_End_of_the.env_File_n14f6m.webp"
   }
];

export default function BlogsPage() {
   const gridRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      const ctx = gsap.context(() => {
         // Hero Animation
         gsap.fromTo(
            ".hero-elem",
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: "power3.out" }
         );

         // Blog Cards Animation
         if (gridRef.current) {
            gsap.fromTo(
               ".blog-card",
               { opacity: 0, y: 40, scale: 0.95 },
               {
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  duration: 0.8, 
                  stagger: 0.15, 
                  ease: "power2.out",
                  scrollTrigger: {
                     trigger: gridRef.current,
                     start: "top 85%",
                     toggleActions: "play none none reverse",
                  }
               }
            );
         }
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

            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24" ref={gridRef}>

               <div className="text-center max-w-3xl mx-auto mb-24">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-purple-300 mb-8 backdrop-blur-md">
                     <FaBookOpen className="text-purple-400" />
                     Engineering Blog
                  </div>
                  <h1 className="hero-elem text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                     Insights on
                     <p
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
                     >
                        <span className="italic font-normal">Infrastructure</span>
                     </p>
                  </h1>
                  <p className="text-xl text-neutral-400 leading-relaxed">
                     Deep dives, technical tutorials, and architectural patterns from the engineers building the future of deployment.
                  </p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {blogs.map((blog) => (
                     <Link
                        href={`/blogs/${blog.id}`}
                        key={blog.id}
                        className="blog-card group cursor-pointer hover:border-white/20"
                     >
                        <div className="relative h-full p-px rounded-3xl ">
                           <div className="relative h-full bg-[#121214]/90 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/5 flex flex-col">

                              <div className="h-56 w-full opacity-80 group-hover:opacity-100 transition-opacity duration-500 relative overflow-hidden bg-[#121214]">
                                 <Image fill src={blog.image} alt={blog.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                 <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-xs font-bold text-white uppercase tracking-wider z-10">
                                    {blog.category}
                                 </div>
                              </div>

                              <div className="px-6 py-6 flex flex-col flex-1">
                                 <h3 className="text-xl font-bold text-white mb-4 transition-colors line-clamp-2 leading-tight">
                                    {blog.title}
                                 </h3>
                                 <p className="text-sm text-zinc-400 mb-4 flex-1 line-clamp-3">
                                    {blog.excerpt}
                                 </p>

                                 <div className="flex items-center justify-between text-xs text-zinc-500 pt-4 border-t border-white/10">
                                    <div className="flex items-center gap-2">
                                       <FaCalendar />
                                       {blog.date}
                                    </div>
                                    <div className="flex items-center gap-2">
                                       <FaClock />
                                       {blog.readTime}
                                    </div>
                                 </div>
                              </div>

                           </div>
                        </div>
                     </Link>
                  ))}
               </div>
            </div>
         </main>
         <Footer />
      </div>
   );
}
