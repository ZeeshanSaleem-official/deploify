import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TableOfContents from "@/components/TableOfContents";
import {
   FaFileSignature,
   FaKey,
   FaBan,
   FaCode,
   FaCloud,
   FaExclamationTriangle,
   FaDoorOpen,
   FaCheckCircle,
   FaTimesCircle
} from "react-icons/fa";

export const metadata = {
   title: "Terms of Use | Deploify",
   description: "Read the terms and conditions that govern your use of the Deploify platform and deployment services.",
};

export default function TermsOfUse() {
   const sections = [
      {
         id: "acceptance",
         title: "1. Acceptance of Terms",
         content: (
            <div className="space-y-4">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  These Terms of Use constitute a <strong className="text-white">legally binding agreement</strong> made between you and Deploify concerning your access to and use of our platform and deployment services.
               </p>
               <div className="bg-[#121214]/60 border border-white/10 p-5 rounded-xl flex items-start gap-4">
                  <FaExclamationTriangle className="text-white text-2xl mt-1 shrink-0" />
                  <p className="text-zinc-300 text-sm leading-relaxed">
                     By accessing or using the Deploify platform, you agree to be bound by these Terms of Use. If you do not agree with all of these terms, you are <strong className="text-white">expressly prohibited</strong> from using the platform and must discontinue use immediately.
                  </p>
               </div>
            </div>
         )
      },
      {
         id: "security",
         title: "2. Account Security",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  To use Deploify's core features, you must register for an account. You explicitly agree to:
               </p>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#121214]/60 border border-white/10 p-5 rounded-xl">
                     <h4 className="text-white font-bold mb-2 flex items-center gap-2"><FaCheckCircle className="text-white" /> Accuracy</h4>
                     <p className="text-zinc-400 text-sm">Provide true, accurate, current, and complete registration information.</p>
                  </div>
                  <div className="bg-[#121214]/60 border border-white/10 p-5 rounded-xl">
                     <h4 className="text-white font-bold mb-2 flex items-center gap-2"><FaCheckCircle className="text-white" /> Security</h4>
                     <p className="text-zinc-400 text-sm">Maintain the extreme security of your password and OAuth connections (e.g., GitHub, GitLab).</p>
                  </div>
                  <div className="bg-[#121214]/60 border border-white/10 p-5 rounded-xl">
                     <h4 className="text-white font-bold mb-2 flex items-center gap-2"><FaCheckCircle className="text-white" /> Notification</h4>
                     <p className="text-zinc-400 text-sm">Promptly notify us of any unauthorized use of your account or breach of security.</p>
                  </div>
                  <div className="bg-[#121214]/60 border border-white/10 p-5 rounded-xl">
                     <h4 className="text-white font-bold mb-2 flex items-center gap-2"><FaCheckCircle className="text-white" /> Responsibility</h4>
                     <p className="text-zinc-400 text-sm">Accept <strong className="text-white">full responsibility</strong> for all activities, builds, and deployments under your account.</p>
                  </div>
               </div>
            </div>
         )
      },
      {
         id: "aup",
         title: "3. Acceptable Use Policy",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  Our infrastructure is engineered specifically to host modern web applications. You agree <strong className="text-white">NOT</strong> to use the Deploify platform to host, deploy, or distribute:
               </p>
               <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <li className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-xl border border-white/10">
                     <FaTimesCircle className="text-white mt-1 shrink-0 text-xl" />
                     <div>
                        <strong className="text-white block mb-1">Malicious Software</strong>
                        <span className="text-zinc-400 text-sm">Viruses, malware, ransomware, or code explicitly designed to exploit vulnerabilities.</span>
                     </div>
                  </li>
                  <li className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-xl border border-white/10">
                     <FaTimesCircle className="text-white mt-1 shrink-0 text-xl" />
                     <div>
                        <strong className="text-white block mb-1">Cryptocurrency Miners</strong>
                        <span className="text-zinc-400 text-sm">Any code that utilizes our servers for the purpose of mining cryptocurrencies.</span>
                     </div>
                  </li>
                  <li className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-xl border border-white/10">
                     <FaTimesCircle className="text-white mt-1 shrink-0 text-xl" />
                     <div>
                        <strong className="text-white block mb-1">Phishing and Spam</strong>
                        <span className="text-zinc-400 text-sm">Websites designed to deceptively harvest user credentials or send unsolicited mass emails.</span>
                     </div>
                  </li>
                  <li className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-xl border border-white/10">
                     <FaTimesCircle className="text-white mt-1 shrink-0 text-xl" />
                     <div>
                        <strong className="text-white block mb-1">Network Abuse</strong>
                        <span className="text-zinc-400 text-sm">Performing DDoS attacks, port scanning, or attempting to compromise other tenants on our edge network.</span>
                     </div>
                  </li>
               </ul>
               <div className="bg-white/5 border border-white/10 p-5 rounded-xl text-zinc-300 text-sm font-medium">
                  Violation of the Acceptable Use Policy will result in immediate termination of your account and permanent suspension of all related deployments without prior notice.
               </div>
            </div>
         )
      },
      {
         id: "ip",
         title: "4. Intellectual Property",
         content: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-[#121214]/60 p-6 rounded-2xl border border-white/10">
                  <h4 className="text-xl font-bold text-white mb-3">Your Code</h4>
                  <p className="text-zinc-400 leading-relaxed">
                     Deploify claims <strong className="text-white">absolutely no ownership</strong> over the source code, content, or data that you deploy using our platform. You retain 100% of all intellectual property rights to your applications.
                  </p>
               </div>
               <div className="bg-[#121214]/60 p-6 rounded-2xl border border-white/10">
                  <h4 className="text-xl font-bold text-white mb-3">Our Platform</h4>
                  <p className="text-zinc-400 leading-relaxed">
                     The Deploify platform, including its dashboard, deployment engine architecture, logos, and documentation, are the exclusive property of Deploify and are protected by copyright and trademark laws.
                  </p>
               </div>
            </div>
         )
      },
      {
         id: "availability",
         title: "5. Service Availability",
         content: (
            <div className="space-y-4">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  We strive to provide maximum uptime and reliable zero-downtime deployments. However, the platform is provided on an <strong className="text-white bg-white/10 px-2 py-0.5 rounded italic">"as is"</strong> and <strong className="text-white bg-white/10 px-2 py-0.5 rounded italic">"as available"</strong> basis.
               </p>
               <p className="text-zinc-400 leading-relaxed">
                  We reserve the right to modify, suspend, or discontinue any part of the service at any time for maintenance, security upgrades, or operational reasons. We will always attempt to provide advance notice for scheduled maintenance windows.
               </p>
            </div>
         )
      },
      {
         id: "liability",
         title: "6. Limitation of Liability",
         content: (
            <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl">
               <p className="text-zinc-300 mb-6 leading-relaxed">
                  To the fullest extent permitted by law, in no event will Deploify, its directors, employees, or agents be liable to you or any third party for any direct, indirect, consequential, exemplary, incidental, special, or punitive damages.
               </p>
               <p className="text-zinc-400 mb-4 font-semibold uppercase text-sm tracking-wider">This includes, without limitation, damages arising from:</p>
               <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <li className="bg-white/5 p-4 rounded-xl text-sm text-zinc-300 border border-white/10 text-center flex flex-col items-center justify-center">
                     <span className="block text-2xl mb-2">🛑</span>
                     Your use or inability to use the platform.
                  </li>
                  <li className="bg-white/5 p-4 rounded-xl text-sm text-zinc-300 border border-white/10 text-center flex flex-col items-center justify-center">
                     <span className="block text-2xl mb-2">🔓</span>
                     Unauthorized access to your deployments or secrets.
                  </li>
                  <li className="bg-white/5 p-4 rounded-xl text-sm text-zinc-300 border border-white/10 text-center flex flex-col items-center justify-center">
                     <span className="block text-2xl mb-2">🔌</span>
                     Downtime due to external network failures.
                  </li>
               </ul>
            </div>
         )
      },
      {
         id: "termination",
         title: "7. Termination",
         content: (
            <div className="flex flex-col md:flex-row items-center gap-6 bg-white/5 border border-white/10 p-6 rounded-2xl">
               <div className="w-16 h-16 shrink-0 bg-white/10 rounded-full flex items-center justify-center">
                  <FaDoorOpen className="text-3xl text-white" />
               </div>
               <div>
                  <h4 className="text-xl font-bold text-white mb-2">Leaving the Platform</h4>
                  <p className="text-zinc-400 leading-relaxed">
                     You may terminate these Terms of Use at any time by securely deleting your account from the Deploify dashboard. Upon deletion, all of your associated repositories, environment variables, and active deployments will be <strong className="text-white">permanently wiped</strong> from our servers.
                  </p>
               </div>
            </div>
         )
      }
   ];

   return (
      <div
         style={{
            backgroundImage: "url(/bg-hero.webp)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed"
         }}>
         <Header />

         <main className="min-h-screen text-white selection:bg-white/30 pb-32">
            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32">

               <div className="flex flex-col lg:flex-row gap-16 items-start">

                  {/* Left Side: Content */}
                  <div className="flex-1 w-full min-w-0 max-w-4xl">
                     {/* Page Header */}
                     <div className="mb-20 border-b border-white/10 pb-10">
                        <div className="inline-flex items-center justify-center gap-2 px-4 py-2 mb-8 bg-white/10 border border-white/20 rounded-full text-xs font-bold text-white uppercase tracking-wider backdrop-blur-md">
                           <FaFileSignature /> Legal Agreements
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
                           Terms of Use
                        </h1>
                        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl leading-relaxed">
                           The rules and guidelines that govern your use of the Deploify deployment engine and global edge network.
                        </p>
                        <p className="text-zinc-500 text-sm mt-6 font-medium">
                           Last updated: <span className="text-zinc-300">June 3, 2026</span>
                        </p>
                     </div>

                     {/* Flat List of Sections */}
                     <div className="space-y-16">
                        {sections.map((section, index) => (
                           <section key={index}>
                              <h2 id={section.id} className="text-2xl font-bold text-white mb-6 flex items-center gap-3 scroll-mt-32">
                                 {section.title}
                              </h2>
                              {section.content}
                           </section>
                        ))}
                     </div>
                  </div>

                  {/* Right Side: Table of Contents */}
                  <TableOfContents
                     accentColor="text-white"
                     links={sections.map(s => ({ id: s.id, label: s.title }))}
                  />

               </div>
            </div>
         </main>

         <Footer />
      </div>
   );
}
