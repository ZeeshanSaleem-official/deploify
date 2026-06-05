import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TableOfContents from "@/components/TableOfContents";
import {
   FaShieldAlt,
   FaUserShield,
   FaServer,
   FaCodeBranch,
   FaLock,
   FaCheckCircle,
   FaRobot,
   FaDatabase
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
                     "Providing real-time deployment logs and actionable debugging telemetry.",
                     "Processing your queries through our AI-powered assistant (Deploify AI) to deliver deployment guidance and troubleshooting support.",
                     "Provisioning and managing cloud databases (PostgreSQL, MySQL, MongoDB, Redis) within the Deploify Storage infrastructure."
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
         id: "ai-services",
         title: "3. AI-Powered Services (Gemini Integration)",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  Deploify integrates <strong className="text-white">Google Gemini</strong> to power our AI assistant (&quot;Deploify AI&quot;). Understanding how your data is handled during AI interactions is critical to us:
               </p>

               <div className="space-y-4">
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaRobot className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">Data Sent to the AI</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">When you interact with Deploify AI, your conversation messages (prompts and follow-ups) are transmitted to the <strong className="text-white">Google Gemini API</strong> for real-time processing and response generation. The AI assistant is strictly scoped to Deploify-related topics including deployments, build errors, configuration, and platform features.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaLock className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">No Persistent Storage of Conversations</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">Deploify does <strong className="text-white">not</strong> store, log, or persist any AI conversation data on our servers after your browser session ends. Conversations exist only in your browser&apos;s memory during the active session and are discarded upon navigating away or closing the page.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaShieldAlt className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">Third-Party Data Processing</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">Google may process your AI conversation data in accordance with its own <strong className="text-white">Gemini API Terms of Service</strong> and privacy policies. Deploify <strong className="text-white">never sells, shares, or transfers</strong> AI conversation data to any third parties beyond what is strictly necessary for the Gemini API to generate responses.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaUserShield className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">Model Selection & Rate Limiting</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">Deploify AI supports multiple Gemini models (Gemini 3.5 Flash, 2.5 Flash, 2.5 Flash Lite, 3.1 Flash Lite). If a selected model reaches its rate limit, the system automatically falls back to the next available model. This fallback mechanism does not involve any additional data collection or storage.</p>
                     </div>
                  </div>
               </div>

               <div className="bg-white/5 border border-white/10 p-5 rounded-xl text-zinc-300 text-sm font-medium">
                  <strong className="text-white">Recommendation:</strong> Avoid sharing sensitive credentials, API keys, or personal secrets in AI conversations. While we do not store conversations, exercise caution when providing sensitive information in any AI interaction.
               </div>
            </div>
         )
      },
      {
         id: "storage",
         title: "4. Cloud Storage & Database Services",
         content: (
            <div className="space-y-6">
               <p className="text-zinc-300 text-lg leading-relaxed">
                  Deploify&apos;s Storage feature allows you to provision and manage high-performance databases directly from the dashboard. Here is how we handle your storage data:
               </p>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl">
                     <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-3">
                        <FaDatabase className="text-white" /> Database Provisioning
                     </h4>
                     <p className="text-zinc-400 text-sm leading-relaxed">
                        When you create a database (PostgreSQL, MySQL, MongoDB, or Redis), we collect the <strong className="text-white font-semibold">database name, engine type, and password</strong> you provide. A secure connection URL is generated and stored in an encrypted format. We <strong className="text-white font-semibold">never</strong> store your database password in plain text.
                     </p>
                  </div>
                  <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl">
                     <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-3">
                        <FaLock className="text-white" /> Connection Credentials
                     </h4>
                     <p className="text-zinc-400 text-sm leading-relaxed">
                        Database connection URLs contain authentication credentials and are <strong className="text-white font-semibold">encrypted at rest</strong> within our infrastructure. On the dashboard, connection strings are <strong className="text-white font-semibold">masked by default</strong> and only revealed upon explicit user action to prevent accidental exposure.
                     </p>
                  </div>
                  <div className="bg-[#121214]/60 border border-white/10 p-6 rounded-2xl md:col-span-2">
                     <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-3">
                        <FaServer className="text-white" /> Your Data Ownership
                     </h4>
                     <p className="text-zinc-400 text-sm leading-relaxed">
                        Deploify provides the database infrastructure but <strong className="text-white font-semibold">does not access, read, monitor, or analyze</strong> the contents of your provisioned databases. All data stored within your databases remains under your <strong className="text-white font-semibold">full and exclusive ownership</strong>. Upon account deletion, all provisioned databases and their contents are <strong className="text-white font-semibold">permanently and irreversibly destroyed</strong>.
                     </p>
                  </div>
               </div>
            </div>
         )
      },
      {
         id: "security",
         title: "5. Security & Encryption",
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
                        <p className="text-zinc-400 text-sm leading-relaxed">All project environment variables, secrets, and database credentials are encrypted in our database using advanced asymmetric cryptography. We <strong className="text-white">never</strong> store infrastructure keys or database passwords in plain text.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaUserShield className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">Strict OAuth Scopes</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">We request only the minimum necessary permissions required to read your code and configure webhooks. We do not have write access to alter your source code.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 bg-[#121214]/60 rounded-2xl border border-white/10">
                     <FaRobot className="text-white text-2xl mt-1 shrink-0" />
                     <div>
                        <h4 className="text-white font-bold mb-1">AI Data Isolation</h4>
                        <p className="text-zinc-400 text-sm leading-relaxed">AI conversations processed through Google Gemini are transmitted via encrypted channels (HTTPS/TLS). No conversation data is retained on Deploify servers. The AI API key is managed securely on our infrastructure and never exposed to end users.</p>
                     </div>
                  </div>
               </div>
            </div>
         )
      },
      {
         id: "rights",
         title: "6. Your Rights & Deletion",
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
                  <li className="flex items-center gap-3 text-zinc-300 bg-[#121214]/60 p-4 rounded-xl border border-white/10">
                     <div className="w-2 h-2 rounded-full bg-white" />
                     Delete any or all provisioned databases, which permanently destroys all stored data.
                  </li>
                  <li className="flex gap-3 text-zinc-300 bg-white/5 p-5 rounded-xl border border-white/10">
                     <div className="w-2 h-2 rounded-full bg-white mt-2 shrink-0" />
                     <div>
                        <strong className="text-white block mb-1">Permanently delete your account.</strong>
                        <span className="text-sm text-zinc-400">Initiating an account deletion triggers a cascading wipe of all associated projects, services, deployments, environment variables, provisioned databases, AI session data, and active sessions from our systems. This action is irreversible.</span>
                     </div>
                  </li>
               </ul>
            </div>
         )
      },
      {
         id: "contact",
         title: "7. Contact Us",
         content: (
            <div className="p-8 bg-[#121214]/80 rounded-2xl border border-white/10">
               <h3 className="text-xl font-bold text-white mb-2">Have questions about your privacy?</h3>
               <p className="text-zinc-400 mb-6">
                  If you have any questions, security concerns, or requests regarding this Privacy Policy, AI data processing, storage data practices, or how we handle your data, our dedicated security team is here to help.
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
                        <div className="flex flex-wrap items-center gap-4 mt-6">
                           <p className="text-zinc-500 text-sm font-medium">
                              Last updated: <span className="text-zinc-300">June 3, 2026</span>
                           </p>
                           <a
                              href="/ai?prompt=Summarize our Privacy Policy"
                              className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/15 hover:border-white/30 rounded-full text-xs font-semibold text-white/80 hover:text-white transition-all duration-200 backdrop-blur-md"
                              id="privacy-ask-ai-summary"
                           >
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-cyan-400">
                                 <path d="M10 1a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 1zM5.05 3.05a.75.75 0 011.06 0l1.062 1.06A.75.75 0 116.11 5.173L5.05 4.11a.75.75 0 010-1.06zm9.9 0a.75.75 0 010 1.06l-1.06 1.062a.75.75 0 01-1.062-1.061l1.061-1.06a.75.75 0 011.06 0zM10 7a3 3 0 100 6 3 3 0 000-6zm-6.25 3a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5H3a.75.75 0 01.75.75zm14 0a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5H17a.75.75 0 01.75.75zm-11.89 4.828a.75.75 0 011.06 0l1.06 1.06a.75.75 0 01-1.06 1.061l-1.06-1.06a.75.75 0 010-1.06zm8.84 0a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 11-1.061-1.06l1.06-1.06a.75.75 0 011.06 0z" />
                              </svg>
                              Ask AI for Summary
                           </a>
                        </div>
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
