import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { FiGitBranch } from "react-icons/fi";
import ProjectOptionsDropdown from "./ProjectOptionsDropdown";

function formatTimeAgo(dateString: string) {
   if (!dateString) return '';
   const date = new Date(dateString);
   const now = new Date();
   const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

   if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
   const diffInMinutes = Math.floor(diffInSeconds / 60);
   if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
   const diffInHours = Math.floor(diffInMinutes / 60);
   if (diffInHours < 24) return `${diffInHours}h ago`;
   const diffInDays = Math.floor(diffInHours / 24);
   if (diffInDays < 30) return `${diffInDays}d ago`;

   return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

interface Project {
   id: string;
   name: string;
   slug: string;
   gitRepoUrl: string;
   gitBranch: string;
   isMonorepo: boolean;
   isFavorite: boolean;
   createdAt: string;
}

export default function ProjectCard({ project }: { project: Project }) {
   return (
      <div className="block border border-white/10 rounded-xl p-5 bg-[#0a0a0a] hover:bg-white/5 transition-colors">
         <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2L22 20H2Z" /></svg>
               </div>
               <div>
                  <Link href={`/dashboard/projects/${project.slug}`} className="hover:underline">
                     <h3 className="text-[15px] font-semibold text-white leading-snug">{project.name}</h3>
                  </Link>
                  <span className="text-[13px] text-white/50 hover:underline">{project.slug}</span>
               </div>
            </div>
            <ProjectOptionsDropdown projectId={project.id} projectSlug={project.slug} isFavorite={project.isFavorite} />
         </div>

         <Link href={project.gitRepoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-white/80 hover:bg-white/10 transition-colors mb-3">
            <FaGithub className="text-[13px]" />
            {project.gitRepoUrl.replace("https://github.com/", "")}
         </Link>

         <div>
            {project.isMonorepo && (
               <p className="text-sm font-semibold mb-0.5 text-blue-400">Monorepo</p>
            )}
            <p className="text-xs text-white/50 flex items-center gap-1 mt-1">
               {formatTimeAgo(project.createdAt)} on <FiGitBranch className="text-[10px]" /> {project.gitBranch}
            </p>
         </div>
      </div>
   );
}
