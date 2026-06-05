"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ThemeButton from "@/components/ThemeButton";
import { IoPersonOutline, IoMailOutline, IoChatbubbleOutline, IoDocumentTextOutline } from "react-icons/io5";
import {
   FaEnvelope,
   FaMapMarkerAlt,
   FaComments,
   FaGithub,
   FaPaperPlane,
   FaLinkedin
} from "react-icons/fa";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { FaXTwitter } from "react-icons/fa6";
import { sendContactEmail } from "@/app/actions/contact.action";
import { toast } from "sonner";

if (typeof window !== "undefined") {
   gsap.registerPlugin(ScrollTrigger);
}

export default function ContactPage() {
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [isSubmitted, setIsSubmitted] = useState(false);
   const [formData, setFormData] = useState({
      firstName: "",
      lastName: "",
      email: "",
      topic: "general",
      message: "",
   });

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

   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { id, value } = e.target;
      setFormData(prev => ({ ...prev, [id]: value }));
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);

      const payload = {
         name: `${formData.firstName} ${formData.lastName}`.trim(),
         email: formData.email,
         topic: formData.topic,
         message: formData.message,
      };

      try {
         const result = await sendContactEmail(payload);
         if (result.success) {
            setIsSubmitted(true);
            toast.success(result.message);
            setFormData({
               firstName: "",
               lastName: "",
               email: "",
               topic: "general",
               message: "",
            });
            setTimeout(() => setIsSubmitted(false), 5000);
         } else {
            toast.error(result.message);
         }
      } catch (error) {
         toast.error("Failed to send message. Please try again.");
      } finally {
         setIsSubmitting(false);
      }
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
                  <div className="hero-elem inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-cyan-300 mb-8 backdrop-blur-md">
                     <FaComments className="text-cyan-400" />
                     We&apos;re here to help
                  </div>
                  <h1 className="hero-elem text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                     Let&apos;s start a
                     <p
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
                     >
                        <span className="italic font-normal">Conversation</span>
                     </p>
                  </h1>
                  <p className="hero-elem text-lg text-neutral-400 leading-relaxed">
                     Whether you have a question about features, pricing, need a demo, or anything else, our team is ready to answer all your questions.
                  </p>
               </div>
            </div>

            {/* Main Content: Info & Form */}
            <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

                  {/* Left Column: Contact Info */}
                  <div ref={infoRef} className="space-y-12 col-span-1">

                     <h3 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
                        Get in touch
                     </h3>
                     <div>
                        <div className="space-y-6">
                           <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                 <FaEnvelope className="text-white text-xl" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-semibold text-white mb-1">Email Support</h4>
                                 <p className="text-neutral-400 text-sm mb-1">Our friendly team is here to help.</p>
                                 <a href="mailto:support@deploify.cloud" className="text-neutral-300 hover:text-white transition-colors font-medium">support@deploify.cloud</a>
                              </div>
                           </div>

                           <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                 <FaComments className="text-white text-xl" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-semibold text-white mb-1">Enterprise Sales</h4>
                                 <p className="text-neutral-400 text-sm mb-1">Custom plans for large teams.</p>
                                 <a href="mailto:sales@deploify.cloud" className="text-neutral-300 hover:text-white transition-colors font-medium">sales@deploify.cloud</a>
                              </div>
                           </div>

                           <div className="flex items-start gap-4">
                              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                 <FaMapMarkerAlt className="text-white text-xl" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-semibold text-white mb-1">Global HQ</h4>
                                 <p className="text-neutral-400 text-sm mb-1">Remote-first, born on the internet.</p>
                                 <span className="text-neutral-300 font-medium">Lahore, Pakistan</span>
                              </div>
                           </div>
                        </div>
                     </div>

                     <h4 className="text-3xl font-bold text-white mb-6 leading-tight">
                        Follow us
                     </h4>
                     <div className="flex gap-8">
                        <Link href="https://github.com/ixismail" target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-white transition-all hover:scale-110">
                           <FaGithub size={30} />
                        </Link>
                        <Link href="https://x.com/Ismail_x47" target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-white transition-all hover:scale-110">
                           <FaXTwitter size={30} />
                        </Link>
                        <Link href="https://www.linkedin.com/in/ismail-x47" target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-white transition-all hover:scale-110">
                           <FaLinkedin size={30} />
                        </Link>
                     </div>
                  </div>

                  {/* Right Column: Contact Form */}
                  <div ref={formRef} className="col-span-2 max-w-xl mx-auto w-full">
                     <div className="relative p-px rounded-3xl bg-linear-to-b from-white/10 to-transparent">
                        <div className="relative border border-white/5 rounded-3xl p-8 md:p-10">

                           <form onSubmit={handleSubmit} className="space-y-6">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                 <div className="space-y-1">
                                    <label htmlFor="firstName" className="text-sm text-gray-300 flex items-center gap-1.5">
                                       <IoPersonOutline size={16} aria-hidden="true" />
                                       <span>First name <span className="text-red-500" aria-hidden="true">*</span></span>
                                    </label>
                                    <input
                                       type="text"
                                       id="firstName"
                                       value={formData.firstName}
                                       onChange={handleChange}
                                       required
                                       className="input-primary"
                                       placeholder="John"
                                    />
                                 </div>
                                 <div className="space-y-1">
                                    <label htmlFor="lastName" className="text-sm text-gray-300 flex items-center gap-1.5">
                                       <IoPersonOutline size={16} aria-hidden="true" />
                                       <span>Last name <span className="text-red-500" aria-hidden="true">*</span></span>
                                    </label>
                                    <input
                                       type="text"
                                       id="lastName"
                                       value={formData.lastName}
                                       onChange={handleChange}
                                       required
                                       className="input-primary"
                                       placeholder="Doe"
                                    />
                                 </div>
                              </div>

                              <div className="space-y-1">
                                 <label htmlFor="email" className="text-sm text-gray-300 flex items-center gap-1.5">
                                    <IoMailOutline size={16} aria-hidden="true" />
                                    <span>Work email <span className="text-red-500" aria-hidden="true">*</span></span>
                                 </label>
                                 <input
                                    type="email"
                                    id="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="input-primary"
                                    placeholder="john@company.com"
                                 />
                              </div>

                              <div className="space-y-1">
                                 <label htmlFor="topic" className="text-sm text-gray-300 flex items-center gap-1.5">
                                    <IoChatbubbleOutline size={16} aria-hidden="true" />
                                    <span>Subject <span className="text-red-500" aria-hidden="true">*</span></span>
                                 </label>
                                 <select
                                    id="topic"
                                    value={formData.topic}
                                    onChange={handleChange}
                                    className="input-primary appearance-none cursor-pointer"
                                 >
                                    <option value="general" className="bg-[#121214]">General Inquiry</option>
                                    <option value="support" className="bg-[#121214]">Technical Support</option>
                                    <option value="sales" className="bg-[#121214]">Sales & Pricing</option>
                                    <option value="feedback" className="bg-[#121214]">Product Feedback</option>
                                 </select>
                              </div>

                              <div className="space-y-1">
                                 <label htmlFor="message" className="text-sm text-gray-300 flex items-center gap-1.5">
                                    <IoDocumentTextOutline size={16} aria-hidden="true" />
                                    <span>Message <span className="text-red-500" aria-hidden="true">*</span></span>
                                 </label>
                                 <textarea
                                    id="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows={5}
                                    className="input-primary resize-none"
                                    placeholder="How can we help you?"
                                 ></textarea>
                              </div>

                              <div className="pt-2">
                                 <ThemeButton
                                    type="submit"
                                    label={isSubmitted ? "Message Sent!" : "Send Message"}
                                    icon={!isSubmitted ? <FaPaperPlane size={16} /> : undefined}
                                    loading={isSubmitting}
                                    disabled={isSubmitting || isSubmitted}
                                    ariaLabel="Submit contact form"
                                 />
                              </div>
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

