"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { 
   FaEnvelope, 
   FaMapMarkerAlt, 
   FaComments, 
   FaDiscord, 
   FaTwitter, 
   FaGithub,
   FaPaperPlane
} from "react-icons/fa";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

if (typeof window !== "undefined") {
   gsap.registerPlugin(ScrollTrigger);
}

export default function ContactPage() {
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [isSubmitted, setIsSubmitted] = useState(false);

   const heroRef = useRef<HTMLDivElement>(null);
   const formRef = useRef<HTMLDivElement>(null);
   const infoRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      const ctx = gsap.context(() => {
         // Hero Animation
         gsap.fromTo(
            ".hero-elem",
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: "power3.out" }
         );

         // Form & Info Entry Animation
         gsap.fromTo(
            infoRef.current,
            { opacity: 0, x: -30 },
            { opacity: 1, x: 0, duration: 0.8, delay: 0.4, ease: "power2.out" }
         );

         gsap.fromTo(
            formRef.current,
            { opacity: 0, x: 30 },
            { opacity: 1, x: 0, duration: 0.8, delay: 0.6, ease: "power2.out" }
         );
      });

      return () => ctx.revert();
   }, []);

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);
      
      // Simulate API call
      setTimeout(() => {
         setIsSubmitting(false);
         setIsSubmitted(true);
         
         // Reset after 3 seconds
         setTimeout(() => setIsSubmitted(false), 3000);
      }, 1500);
   };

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
            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-16" ref={heroRef}>
               <div className="text-center max-w-3xl mx-auto">
                  <div className="hero-elem inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-purple-300 mb-8 backdrop-blur-md">
                     <FaComments className="text-blue-400" />
                     We&apos;re here to help
                  </div>
                  <h1 className="hero-elem text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                     Let&apos;s start a <span className="text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-blue-500">conversation</span>.
                  </h1>
                  <p className="hero-elem text-xl text-zinc-400 leading-relaxed">
                     Whether you have a question about features, pricing, need a demo, or anything else, our team is ready to answer all your questions.
                  </p>
               </div>
            </div>

            {/* Main Content: Info & Form */}
            <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
                  
                  {/* Left Column: Contact Info */}
                  <div ref={infoRef} className="space-y-12">
                     <div>
                        <h3 className="text-2xl font-bold text-white mb-6">Chat with us</h3>
                        <p className="text-zinc-400 mb-8 leading-relaxed">
                           Speak to our friendly team. We&apos;re actively shaping Deploify based on your feedback and feature requests.
                        </p>
                        
                        <div className="space-y-6">
                           <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                                 <FaEnvelope className="text-purple-400 text-xl" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-semibold text-white mb-1">Email Support</h4>
                                 <p className="text-zinc-400 text-sm mb-1">Our friendly team is here to help.</p>
                                 <a href="mailto:support@deploify.com" className="text-purple-400 hover:text-purple-300 transition-colors font-medium">support@deploify.com</a>
                              </div>
                           </div>

                           <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                                 <FaDiscord className="text-blue-400 text-xl" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-semibold text-white mb-1">Join the Community</h4>
                                 <p className="text-zinc-400 text-sm mb-1">Connect with other developers.</p>
                                 <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors font-medium">discord.gg/deploify</a>
                              </div>
                           </div>

                           <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                                 <FaMapMarkerAlt className="text-emerald-400 text-xl" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-semibold text-white mb-1">Global HQ</h4>
                                 <p className="text-zinc-400 text-sm mb-1">Remote-first, born on the internet.</p>
                                 <span className="text-emerald-400 font-medium">San Francisco, CA</span>
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="pt-8 border-t border-white/10">
                        <h3 className="text-lg font-bold text-white mb-4">Follow us</h3>
                        <div className="flex items-center gap-4">
                           <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:scale-110 transition-all text-zinc-400 hover:text-white">
                              <FaTwitter />
                           </a>
                           <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:scale-110 transition-all text-zinc-400 hover:text-white">
                              <FaGithub />
                           </a>
                           <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:scale-110 transition-all text-zinc-400 hover:text-white">
                              <FaDiscord />
                           </a>
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Contact Form */}
                  <div ref={formRef}>
                     <div className="relative p-px rounded-3xl bg-linear-to-b from-white/10 to-transparent">
                        <div className="absolute inset-0 bg-linear-to-br opacity-50 transition-opacity duration-500 rounded-3xl blur-xl -z-10 from-purple-500/20 to-blue-500/20" />
                        <div className="relative bg-[#09090b]/80 backdrop-blur-2xl border border-white/5 rounded-3xl p-8 md:p-10">
                           
                           <form onSubmit={handleSubmit} className="space-y-6">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                 <div className="space-y-2">
                                    <label htmlFor="firstName" className="text-sm font-medium text-zinc-300">First name</label>
                                    <input 
                                       type="text" 
                                       id="firstName" 
                                       required
                                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all"
                                       placeholder="John"
                                    />
                                 </div>
                                 <div className="space-y-2">
                                    <label htmlFor="lastName" className="text-sm font-medium text-zinc-300">Last name</label>
                                    <input 
                                       type="text" 
                                       id="lastName" 
                                       required
                                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all"
                                       placeholder="Doe"
                                    />
                                 </div>
                              </div>

                              <div className="space-y-2">
                                 <label htmlFor="email" className="text-sm font-medium text-zinc-300">Work email</label>
                                 <input 
                                    type="email" 
                                    id="email" 
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all"
                                    placeholder="john@company.com"
                                 />
                              </div>

                              <div className="space-y-2">
                                 <label htmlFor="subject" className="text-sm font-medium text-zinc-300">Subject</label>
                                 <select 
                                    id="subject" 
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all appearance-none cursor-pointer"
                                 >
                                    <option value="general" className="bg-[#121214]">General Inquiry</option>
                                    <option value="support" className="bg-[#121214]">Technical Support</option>
                                    <option value="sales" className="bg-[#121214]">Sales & Pricing</option>
                                    <option value="feedback" className="bg-[#121214]">Product Feedback</option>
                                 </select>
                              </div>

                              <div className="space-y-2">
                                 <label htmlFor="message" className="text-sm font-medium text-zinc-300">Message</label>
                                 <textarea 
                                    id="message" 
                                    required
                                    rows={5}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all resize-none"
                                    placeholder="How can we help you?"
                                 ></textarea>
                              </div>

                              <button 
                                 type="submit" 
                                 disabled={isSubmitting || isSubmitted}
                                 className="w-full relative group overflow-hidden rounded-xl p-px"
                              >
                                 <div className="absolute inset-0 bg-linear-to-r from-purple-500 to-blue-500 opacity-80 group-hover:opacity-100 transition-opacity" />
                                 <div className="relative flex items-center justify-center gap-2 bg-[#09090b]/40 backdrop-blur-sm px-8 py-4 rounded-[11px] transition-all group-hover:bg-transparent text-white font-semibold">
                                    {isSubmitting ? (
                                       <span className="flex items-center gap-2">
                                          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                             <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                             <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                          </svg>
                                          Sending...
                                       </span>
                                    ) : isSubmitted ? (
                                       <span className="flex items-center gap-2 text-white">
                                          Message Sent!
                                       </span>
                                    ) : (
                                       <span className="flex items-center gap-2">
                                          Send Message <FaPaperPlane className="text-sm" />
                                       </span>
                                    )}
                                 </div>
                              </button>
                           </form>

                        </div>
                     </div>
                  </div>

               </div>
            </div>
         </main>
         <Footer />
      </div>
   );
}
