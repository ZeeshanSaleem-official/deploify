import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TableOfContents from "@/components/TableOfContents";
import {
   FaShieldAlt,
   FaDatabase,
   FaUserShield,
   FaServer,
   FaCodeBranch,
   FaLock,
   FaEnvelope,
   FaCogs,
   FaTrashAlt,
   FaCheckCircle
} from "react-icons/fa";

export const metadata = {
   title: "Privacy Policy | Deploify",
   description: "Understand how Deploify collects, uses, and protects your data, repositories, and infrastructure secrets.",
};

export default function PrivacyPolicy() {
   const sections = [
      {
         id: "info",
         title: "1. Information We Collect",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  When you register for and use Deploify, we collect specific information strictly necessary to operate our continuous deployment infrastructure:
               </p>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl">
                     <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-3">
                        <FaUserShield className="text-white" /> Account Information
                     </h3>
                     <p className="text-zinc-400 text-sm leading-relaxed">
                        To create and manage your account, we collect your <strong className="text-white font-semibold">email address, full name, avatar URL</strong>, and securely <strong className="text-white font-semibold">hashed passwords</strong>. We also generate temporary tokens to facilitate email verification and password resets.
                     </p>
                  </div>

                  <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl">
                     <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-3">
                        <FaCodeBranch className="text-white" /> OAuth & Git Providers
                     </h3>
                     <p className="text-zinc-400 text-sm leading-relaxed">
                        If you authenticate via <strong className="text-white font-semibold">GitHub, GitLab, or Bitbucket</strong>, we securely store your provider username, unique user ID, and <strong className="text-white font-semibold">OAuth access/refresh tokens</strong>. These are used exclusively to act on your behalf to clone and deploy your designated repositories.
                     </p>
                  </div>

                  <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl md:col-span-2">
                     <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-3">
                        <FaServer className="text-white" /> Project & Infrastructure Data
                     </h3>
                     <p className="text-zinc-400 text-sm leading-relaxed">
                        We collect operational data required to deploy your applications. This includes repository URLs, branch names, build commands, and deployment logs. Any <strong className="text-white font-semibold bg-white/10 px-1 py-0.5 rounded">environment variables or secrets</strong> you provide are heavily encrypted at the application layer before being stored in our database. We immediately discard the plain text values.
                     </p>
                  </div>
               </div>
            </div>
         )
      },
      {
         id: "usage",
         title: "2. How We Use Your Info",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  We use the data we collect solely to provide, maintain, and secure the Deploify platform. This includes:
               </p>
               <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                     "Cloning, building, and deploying your source code to our edge infrastructure.",
                     "Authenticating your account and maintaining secure, active browser sessions.",
                     "Communicating important account updates, security alerts, and deployment status notifications.",
                     "Providing real-time deployment logs and actionable debugging telemetry."
                  ].map((item, idx) => (
                     <li key={idx} className="flex items-start gap-3 bg-[#121214]/60 p-4 rounded-xl border border-white/10">
                        <FaCheckCircle className="text-white mt-1 shrink-0" />
                        <span className="text-zinc-300 text-sm leading-relaxed">{item}</span>
                     </li>
                  ))}
               </ul>
            </div>
         )
      },
      {
         id: "security",
         title: "3. Security & Encryption",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  Protecting your application infrastructure is our highest priority. We implement robust, industry-standard security measures:
               </p>
               <div className="space-y-4">
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaLock className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">Encryption at Rest</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">All project environment variables and secrets are encrypted in our database using advanced asymmetric cryptography. We <strong className="text-white">never</strong> store infrastructure keys in plain text.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaUserShield className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">Strict OAuth Scopes</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">We request only the minimum necessary permissions required to read your code and configure webhooks. We do not have write access to alter your source code.</p>
                     </div>
                  </div>
               </div>
            </div>
         )
      },
      {
         id: "rights",
         title: "4. Your Rights & Deletion",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  You maintain <strong className="text-white">absolute control</strong> over your data. Through the Deploify dashboard, you have the fundamental right to:
               </p>
               <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-zinc-300 bg-[#121214]/60 p-4 rounded-xl border border-white/10">
                     <div className="w-2 h-2 rounded-full bg-white" />
                     Access and update your personal information and profile avatar at any time.
                  </li>
                  <li className="flex items-center gap-3 text-zinc-300 bg-[#121214]/60 p-4 rounded-xl border border-white/10">
                     <div className="w-2 h-2 rounded-full bg-white" />
                     Unlink any connected OAuth providers (GitHub, GitLab), which instantly revokes our access.
                  </li>
                  <li className="flex gap-3 text-zinc-300 bg-white/5 p-5 rounded-xl border border-white/10">
                     <div className="w-2 h-2 rounded-full bg-white mt-2 shrink-0" />
                     <div>
                        <strong className="text-white block mb-1">Permanently delete your account.</strong>
                        <span className="text-sm text-zinc-400">Initiating an account deletion triggers a cascading wipe of all associated projects, services, deployments, environment variables, and active sessions from our systems. This action is irreversible.</span>
                     </div>
                  </li>
               </ul>
            </div>
         )
      },
      {
         id: "contact",
         title: "5. Contact Us",
         content: (
            <div className="p-8 bg-[#121214]/80 rounded-2xl border border-white/10">
               <h3 className="text-xl font-bold text-white mb-2">Have questions about your privacy?</h3>
               <p className="text-zinc-400 mb-6">
                  If you have any questions, security concerns, or requests regarding this Privacy Policy or how we handle your data, our dedicated security team is here to help.
               </p>
               <a
                  href="mailto:privacy@deploify.com"
                  className="inline-flex items-center justify-center px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-full transition-colors"
               >
                  Contact Security Team
               </a>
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
                           <FaShieldAlt /> Legal Information
                        </div>
                        <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
                           Privacy Policy
                        </h1>
                        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl leading-relaxed">
                           At Deploify, we believe that transparency is the foundation of trust. Learn exactly how we collect, use, and protect your data and infrastructure.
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
