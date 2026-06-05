import Link from "next/link";
import { FiRefreshCcw, FiChevronDown, FiActivity, FiPlus, FiExternalLink, FiGitBranch, FiGitCommit } from "react-icons/fi";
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
   const domainUrl = service.defaultSubdomain ? `${service.defaultSubdomain}.deploify.cloud` : "pending.deploify.cloud";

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
               <button className="flex items-center gap-2 px-3 py-1.5 bg-transparent hover:bg-white/5 border border-white/10 rounded-lg text-[13px] font-medium text-white transition-colors">
                  <FiRefreshCcw className="text-[14px]" /> Instant Rollback
               </button>
               <div className="flex items-center">
                  <Link
                     href={`https://${domainUrl}`}
                     target="_blank"
                     className="px-4 py-1.5 bg-white hover:bg-gray-200 text-black text-[13px] font-medium rounded-l-lg transition-colors"
                  >
                     Visit
                  </Link>
                  <button className="px-2 py-1.5 bg-white hover:bg-gray-200 text-black border-l border-gray-300 rounded-r-lg transition-colors flex items-center justify-center">
                     <FiChevronDown className="text-[15px]" />
                  </button>
               </div>
            </div>
         </div>

         {/* Body */}
         <div className="flex flex-col lg:flex-row p-6 gap-8">
            {/* Image Preview */}
            <div className="shrink-0 w-full lg:w-[450px] h-[260px] bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden relative group">
               {/* Dummy Image */}
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img
                  src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop"
                  alt="Deployment Preview"
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300"
               />
               <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl pointer-events-none"></div>
            </div>

            {/* Details */}
            <div className="flex-1 flex flex-col gap-6 text-[14px]">
               {/* Deployment Row */}
               <div className="flex items-start justify-between">
                  <div className="flex flex-col gap-1.5">
                     <span className="text-white/60">Deployment</span>
                     <Link href={`https://${domainUrl}`} target="_blank" className="text-white hover:underline font-medium">
                        {domainUrl}
                     </Link>
                  </div>
                  <button className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors">
                     <FiActivity className="text-[15px]" />
                  </button>
               </div>

               {/* Domains Row */}
               <div className="flex flex-col gap-1.5">
                  <span className="text-white/60 flex items-center gap-1.5">
                     Domains <FiPlus className="text-white hover:text-blue-400 cursor-pointer" />
                  </span>
                  <Link href={`https://${domainUrl}`} target="_blank" className="text-white hover:underline font-medium flex items-center gap-1.5">
                     {domainUrl} <FiExternalLink className="text-[13px] text-white/50" />
                  </Link>
               </div>

               {/* Status and Created Row */}
               <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                     <span className="text-white/60">Status</span>
                     <div className="flex items-center gap-2 font-medium text-white">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                        Ready
                     </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                     <span className="text-white/60">Created</span>
                     <div className="flex items-center gap-2 text-white font-medium">
                        {new Date(service.createdAt || project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} by You
                        <FaGithub className="text-[15px] text-white/70" />
                     </div>
                  </div>
               </div>

               {/* Source Row */}
               <div className="flex flex-col gap-2">
                  <span className="text-white/60 mb-0.5">Source</span>
                  <div className="flex items-center gap-2 text-white font-medium">
                     <FiGitBranch className="text-white/60 text-[15px]" />
                     {project.gitBranch}
                  </div>
                  <div className="flex items-center gap-2 text-white/80">
                     <FiGitCommit className="text-white/60 text-[15px]" />
                     <span className="font-mono text-[13px] text-white/60">4e95918</span> Initial Commit
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}
