"use client";

import Link from "next/link";
import { useState } from "react";
import { FiPlus, FiExternalLink, FiGitBranch, FiGitCommit, FiChevronDown } from "react-icons/fi";
import { FaGithub } from "react-icons/fa";

export interface Service {
   id: string;
   name: string;
   slug: string;
   serviceType: string;
   framework?: string;
   runtime: string;
   runtimeVersion: string;
   port?: number;
   defaultSubdomain?: string;
   createdAt?: string;
   latestDeployment?: {
      id: string;
      status: string;
      commitHash: string;
      commitMessage: string;
      branch: string;
      buildDurationMs: number;
      deployDurationMs: number;
      deploymentUrl: string;
      createdAt: string;
      finishedAt?: string;
   };
   latestBuildLogs?: string[];
   latestDeployLogs?: string[];
}

export interface ProjectData {
   id: string;
   name: string;
   slug: string;
   gitRepoUrl: string;
   gitBranch: string;
   createdAt: string;
   services?: Service[];
}

interface ServiceDeploymentCardProps {
   service: Service;
   project: ProjectData;
}

export default function ServiceDeploymentCard({ service, project }: ServiceDeploymentCardProps) {
   const domainUrl = service.latestDeployment?.deploymentUrl || (service.defaultSubdomain ? `${service.defaultSubdomain}.deploify.cloud` : "pending.deploify.cloud");
   const visitHref = domainUrl.startsWith("http") ? domainUrl : `https://${domainUrl}`;
   const [isBuildLogsOpen, setIsBuildLogsOpen] = useState(false);
   const [isDeployLogsOpen, setIsDeployLogsOpen] = useState(false);

   return (
      <div className="border border-white/10 rounded-xl bg-black overflow-hidden flex flex-col">
         {/* Header */}
         <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h2 className="text-[16px] font-semibold text-white capitalize">{service.name} Deployment</h2>
            <div className="flex items-center gap-3">
               <Link
                  href={project.gitRepoUrl || "#"}
                  target="_blank"
                  className="flex items-center gap-2 px-3 py-1.5 bg-transparent hover:bg-white/5 border border-white/10 rounded-lg text-[13px] font-medium text-white transition-colors"
               >
                  <FaGithub className="text-[15px]" /> Repository
               </Link>
               <div className="flex items-center">
                  <Link
                     href={visitHref}
                     target="_blank"
                     className="px-4 py-1.5 bg-white hover:bg-gray-200 text-black text-[13px] font-medium rounded-lg transition-colors"
                  >
                     Visit
                  </Link>
               </div>
            </div>
         </div>

         {/* Body */}
         <div className="flex flex-col lg:flex-row p-6 gap-8">
            {/* Image Preview */}
            <div className="shrink-0 w-full lg:w-[450px] h-[260px] bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden relative flex items-center justify-center">
               <span className="text-white/30 font-medium text-lg tracking-widest uppercase">Preview</span>
               <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none"></div>
            </div>

            {/* Details */}
            <div className="flex-1 flex flex-col gap-6 text-[14px]">
               {/* Deployment Row */}
               <div className="flex items-start justify-between">
                  <div className="flex flex-col gap-1.5">
                     <span className="text-white/60">Deployment</span>
                     <Link href={visitHref} target="_blank" className="text-white hover:underline font-medium">
                        {domainUrl}
                     </Link>
                  </div>
               </div>

               {/* Domains Row */}
               <div className="flex flex-col gap-1.5">
                  <span className="text-white/60 flex items-center gap-1.5">
                     Domains <FiPlus className="text-white hover:text-blue-400 cursor-pointer" />
                  </span>
                  <Link href={visitHref} target="_blank" className="text-white hover:underline font-medium flex items-center gap-1.5">
                     {domainUrl} <FiExternalLink className="text-[13px] text-white/50" />
                  </Link>
               </div>

               {/* Status and Build Time Row */}
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                     <span className="text-white/60">Status</span>
                     <div className="flex items-center gap-2 font-medium text-white capitalize">
                        <span className={`w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)] ${service.latestDeployment?.status === 'ready' || service.latestDeployment?.status === 'success' ? 'bg-[#10b981]' : service.latestDeployment?.status === 'failed' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]'}`}></span>
                        {service.latestDeployment?.status || 'Queued'}
                     </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <span className="text-white/60">Build Time</span>
                     <div className="flex items-center gap-2 text-white font-medium">
                        {service.latestDeployment?.buildDurationMs ? `${Math.round(service.latestDeployment.buildDurationMs / 1000)}s` : '-'}
                     </div>
                  </div>
               </div>

               {/* Source Row */}
               <div className="flex flex-col gap-2">
                  <span className="text-white/60 mb-0.5">Source</span>
                  <div className="flex items-center gap-2 text-white font-medium">
                     <FiGitBranch className="text-white/60 text-[15px]" />
                     {service.latestDeployment?.branch || project.gitBranch}
                  </div>
                  <div className="flex items-center gap-2 text-white/80">
                     <FiGitCommit className="text-white/60 text-[15px]" />
                     <span className="font-mono text-[13px] text-white/60">
                        {service.latestDeployment?.commitHash ? service.latestDeployment.commitHash.substring(0, 7) : '4e95918'}
                     </span>
                     <span className="truncate">{service.latestDeployment?.commitMessage || 'Initial Commit'}</span>
                  </div>
               </div>
            </div>
         </div>

         {/* Logs Section */}
         <div className="border-t border-white/10 flex flex-col divide-y divide-white/10">
            <div>
               <button
                  onClick={() => setIsBuildLogsOpen(!isBuildLogsOpen)}
                  className="w-full flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-white/5 transition-colors select-none"
               >
                  <span className="text-[14px] font-medium text-white/80 hover:text-white transition-colors">Build Logs</span>
                  <FiChevronDown className={`text-white/50 transition-transform duration-300 ${isBuildLogsOpen ? 'rotate-180' : ''}`} />
               </button>
               <div className={`grid transition-all duration-300 ease-in-out ${isBuildLogsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                     <div className="px-6 pb-4 pt-2">
                        <div className="bg-[#0a0a0a] border border-white/10 rounded-lg p-4 font-mono text-[13px] text-white/60 h-64 overflow-y-auto">
                           <p className="text-white/40 mb-2">Logs for {service.name} build...</p>
                           {service.latestBuildLogs && service.latestBuildLogs.length > 0 ? (
                              service.latestBuildLogs.map((log, i) => (
                                 <div key={i}>{log}</div>
                              ))
                           ) : (
                              <div>Waiting for build logs...</div>
                           )}
                           {service.latestDeployment?.status === 'ready' || service.latestDeployment?.status === 'success' ? (
                              <div className="text-green-400 mt-2">[Build] Build completed successfully.</div>
                           ) : service.latestDeployment?.status === 'failed' ? (
                              <div className="text-red-400 mt-2">[Build] Build failed.</div>
                           ) : null}
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            <div>
               <button
                  onClick={() => setIsDeployLogsOpen(!isDeployLogsOpen)}
                  className="w-full flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-white/5 transition-colors select-none"
               >
                  <span className="text-[14px] font-medium text-white/80 hover:text-white transition-colors">Deployment Logs</span>
                  <FiChevronDown className={`text-white/50 transition-transform duration-300 ${isDeployLogsOpen ? 'rotate-180' : ''}`} />
               </button>
               <div className={`grid transition-all duration-300 ease-in-out ${isDeployLogsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                     <div className="px-6 pb-4 pt-2">
                        <div className="bg-[#0a0a0a] border border-white/10 rounded-lg p-4 font-mono text-[13px] text-white/60 h-64 overflow-y-auto">
                           <p className="text-white/40 mb-2">Logs for {service.name} deployment...</p>
                           {service.latestDeployLogs && service.latestDeployLogs.length > 0 ? (
                              service.latestDeployLogs.map((log, i) => (
                                 <div key={i}>{log}</div>
                              ))
                           ) : (
                              <div>Waiting for deployment logs...</div>
                           )}
                           {service.latestDeployment?.status === 'ready' || service.latestDeployment?.status === 'success' ? (
                              <div className="text-green-400 mt-2">[Deploy] Service is live at {domainUrl}</div>
                           ) : service.latestDeployment?.status === 'failed' ? (
                              <div className="text-red-400 mt-2">[Deploy] Deployment failed.</div>
                           ) : null}
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}
