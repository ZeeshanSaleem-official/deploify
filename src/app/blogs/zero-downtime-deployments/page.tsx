import React from "react";
import { FaArrowLeft, FaCalendar, FaClock } from "react-icons/fa";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import TableOfContents from "@/components/TableOfContents";
import Image from "next/image";

export default function ZeroDowntimeBlog() {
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

            <div className="relative z-10 max-w-6xl mx-auto px-6 pt-10 pb-32">
               <Link
                  href="/blogs"
                  className="group mb-12 inline-flex items-center gap-2 rounded-full text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-all backdrop-blur-md"
               >
                  <FaArrowLeft className="text-xs transition-transform group-hover:-translate-x-1" />
                  Back to all articles
               </Link>

               <div className="flex flex-col lg:flex-row gap-16 items-start">
                  <div className="flex-1 w-full min-w-0 max-w-4xl">

                     <div className="mb-16 text-center">
                        <div className="inline-block px-3 py-1 mb-6 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs font-bold text-emerald-400 uppercase tracking-wider">
                           Infrastructure
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-8 leading-tight tracking-tight">
                           Mastering Zero-Downtime Deployments at the Edge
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
                              May 28, 2026
                           </div>
                           <div className="w-1 h-1 rounded-full bg-zinc-600"></div>
                           <div className="flex items-center gap-2">
                              <FaClock className="text-zinc-500" />
                              15 min read
                           </div>
                        </div>
                     </div>

                     <div className="w-full aspect-vide md:h-[500px] md:aspect-auto rounded-3xl mb-16 relative overflow-hidden border border-white/10 shadow-2xl shadow-emerald-500/10 bg-[#121214]">
                        <Image fill src="https://res.cloudinary.com/drq4d1siw/image/upload/v1780475303/Mastering_Zero-Downtime_Deployments_cvuuzu.webp" alt="Mastering Zero-Downtime Deployments" className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-[#09090b]/80"></div>
                     </div>

                     <article className="prose prose-invert prose-lg max-w-none space-y-8 text-lg text-zinc-300 leading-relaxed font-serif">
                        <p className="text-xl text-zinc-400 font-sans italic">
                           &quot;We will be undergoing scheduled maintenance tonight from 2 AM to 4 AM.&quot; For anyone who developed software in the 2000s and early 2010s, this phrase brings back traumatic memories. Today, users expect applications to be available 24/7/365. The era of the maintenance window is dead. Welcome to the era of zero-downtime deployments.
                        </p>

                        <h2 id="what-is" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">What is Zero-Downtime Deployment?</h2>
                        <p>
                           Zero-downtime deployment is precisely what it sounds like: updating a live web application or service to a new version without dropping a single user request. The application remains 100% responsive throughout the entire deployment lifecycle.
                        </p>
                        <p>
                           Achieving this manually is notoriously difficult. It requires a flawless orchestration of traffic routing, server provisioning, process management, and connection draining.
                        </p>

                        <h2 id="dark-ages" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">The Dark Ages: FTP and Script Restarts</h2>
                        <p>
                           Historically, deploying an application meant transferring files via FTP directly to a production server, then SSHing into the box to restart the Apache or Nginx process. During the seconds (or minutes) it took for the process to reboot, any user attempting to access the site would be greeted with a dreaded 502 Bad Gateway error.
                        </p>
                        <p>
                           As traffic grew, companies adopted horizontal scaling with hardware load balancers. A deployment meant manually pulling one server out of the load balancer pool, updating it, putting it back in, and repeating the process for all servers. It was tedious, highly prone to human error, and anxiety-inducing.
                        </p>

                        <h2 id="container" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">The Container Revolution and Orchestration</h2>
                        <p>
                           The introduction of Docker containers and orchestration engines like Kubernetes fundamentally changed the landscape. Applications were no longer bound to specific physical servers; they were portable, immutable artifacts.
                        </p>
                        <p>
                           Modern zero-downtime deployments generally utilize one of two strategies: Blue/Green or Rolling Updates.
                        </p>
                        <ul className="list-disc pl-8 space-y-4 text-zinc-300 mt-6 font-sans">
                           <li>
                              <strong className="text-white">Blue/Green Deployments:</strong> You run two identical production environments. Blue is currently live. You deploy the new code to Green, run your smoke tests, and when you are confident, you flip the switch at the router level. Traffic instantly shifts to Green. If something goes wrong, you immediately flip the switch back to Blue.
                           </li>
                           <li>
                              <strong className="text-white">Rolling Updates:</strong> Rather than duplicating the entire infrastructure, you slowly replace old instances with new ones. If you have 10 containers running v1, the orchestrator starts 2 containers of v2. Once they are healthy, it kills 2 containers of v1. It repeats this process until all 10 containers are running v2.
                           </li>
                        </ul>

                        <h2 id="role" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">The Role of the Edge and the Reverse Proxy</h2>
                        <p>
                           The critical component in a zero-downtime deployment is the reverse proxy (like NGINX, HAProxy, or modern edge proxies like Envoy and Cloudflare). The proxy sits between the internet and your application containers.
                        </p>
                        <p>
                           When a new container starts, the proxy doesn&apos;t immediately send it traffic. It relies on a <strong>Health Check</strong>. The proxy pings a specific endpoint (e.g., `/health`) every few seconds. Only when the container responds with a 200 OK does the proxy add it to the active pool.
                        </p>
                        <p>
                           Equally important is <strong>Connection Draining</strong>. When an old container needs to be spun down, the proxy stops sending it *new* requests, but allows existing, in-flight requests to finish before sending the SIGTERM signal to kill the container. This ensures that a user uploading a file doesn&apos;t get disconnected mid-upload simply because a deployment occurred.
                        </p>

                        <h2 id="paas" className="text-3xl font-bold text-white mt-12 mb-6 font-sans">PaaS: Democratizing Zero-Downtime</h2>
                        <p>
                           Configuring health checks, connection draining, and load balancer state transitions in Kubernetes is a full-time job. This is where modern PaaS solutions step in.
                        </p>
                        <p>
                           Platforms like Deploify abstract this entire orchestration dance. When a user pushes code, the PaaS provisions an isolated build container, creates the immutable image, and deploys it to the edge. The platform&apos;s internal ingress controllers automatically handle the health checking and connection draining.
                        </p>
                        <p>
                           The developer simply types `git push`. The platform handles the magic. By removing the need to configure NGINX manually, engineering teams can focus entirely on shipping product features rather than writing infrastructure-as-code scripts.
                        </p>
                     </article>
                  </div>

                  <TableOfContents
                     accentColor="text-emerald-400"
                     links={[
                        { id: "what-is", label: "What is Zero-Downtime?" },
                        { id: "dark-ages", label: "The Dark Ages" },
                        { id: "container", label: "Container Revolution" },
                        { id: "role", label: "Edge and Reverse Proxy" },
                        { id: "paas", label: "PaaS Democratization" }
                     ]}
                  />
               </div>
            </div>
         </main>
         <Footer />
      </div>
   );
}
