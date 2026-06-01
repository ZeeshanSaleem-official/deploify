import Link from "next/link";
import { FiExternalLink } from "react-icons/fi";
import { getDashboardData } from "@/actions/get_dashboard_data";
import ProjectNameForm from "@/components/ProjectNameForm";
import ProjectSlugForm from "@/components/ProjectSlugForm";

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

export default async function ProjectSettingsPage({ params }: { params: Promise<{ projectId: string }> }) {
   const { projectId } = await params;
   const data = await getDashboardData();
   if (!data) return null;

   const project = data.projects.find((p: { id: string, slug: string, name: string, createdAt: string }) => p.id === projectId || p.slug === projectId);
   if (!project) return <div className="p-10 text-white">Project not found</div>;

   return (
      <div className="flex min-h-screen bg-black text-white selection:bg-white/30">

         {/* Main Content */}
         <main className="flex-1 flex flex-col">

            <div className="max-w-5xl w-full mx-auto p-6 md:p-10 space-y-8">

               {/* Project Name Card */}
               <ProjectNameForm
                  projectId={projectId}
                  currentName={project.name}
               />

               {/* Preview Deployment Suffix Card */}
               <ProjectSlugForm
                  projectId={projectId}
                  currentSlug={project.slug}
               />

               <section className="border border-white/10 rounded-xl bg-black overflow-hidden flex flex-col">
                  <div className="p-6">
                     <h2 className="text-[18px] font-semibold text-white mb-2">Preview Deployment Suffix</h2>
                     <p className="text-[14px] max-w-2xl text-white/60 mb-5 leading-relaxed">
                        By default, the URL of every new Project Deployment ends with <code className="bg-white/10 px-1.5 py-0.5 rounded text-[13px] font-mono text-white/80">.deploify.cloud</code>. This setting allows you to choose your own custom domain in place of this suffix.
                     </p>

                     <div className="flex items-center border border-white/10 rounded-lg overflow-hidden bg-[#0a0a0a] focus-within:border-white/30 transition-colors w-full max-w-sm opacity-60">
                        <input
                           type="text"
                           placeholder={project.slug}
                           disabled
                           className="flex-1 bg-transparent text-white px-3 py-2 text-[14px] outline-none cursor-not-allowed"
                        />
                        <div className="px-3 py-2 bg-[#111] border-l border-white/10 text-white/40 text-[14px]">
                           .deploify.cloud
                        </div>
                     </div>
                  </div>
                  <div className="bg-[#0a0a0a] border-t border-white/10 px-6 py-3 flex items-center justify-between mt-2">
                     <p className="text-[13px] text-white/60">
                        This feature is available on the <Link href="#" className="text-blue-400 hover:underline">Pro plan <FiExternalLink className="inline" /></Link> for $10 per month.
                     </p>
                     <button className="bg-white hover:bg-gray-100 text-black text-[13px] font-medium px-4 py-1.5 rounded-md transition-colors">
                        Upgrade
                     </button>
                  </div>
               </section>

               {/* Delete Project Card */}
               <section className="border border-red-500/40 rounded-xl bg-black overflow-hidden flex flex-col mt-8">
                  <div className="p-6">
                     <h2 className="text-[18px] font-semibold text-white mb-2">Delete Project</h2>
                     <p className="text-[14px] text-white/60 mb-6">
                        Permanently delete this project and all deployments, domains, environment variables, and settings.
                     </p>

                     <div className="flex items-center gap-4 bg-[#0a0a0a] border border-white/10 rounded-xl p-4 w-fit">
                        <div className="w-24 h-16 bg-[#111] border border-white/5 rounded-lg flex items-center justify-center overflow-hidden">
                           <div className="text-[10px] text-white/20 font-mono">Preview</div>
                        </div>
                        <div className="flex flex-col">
                           <span className="text-[14px] font-medium text-white">{project.name}</span>
                           <span className="text-[12px] text-white/50">Last updated {formatTimeAgo(project.createdAt)}</span>
                        </div>
                     </div>
                  </div>
                  <div className="bg-[#2a0808]/40 border-t border-red-500/40 px-6 py-3 flex justify-end">
                     <button className="bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium px-4 py-1.5 rounded-md transition-colors">
                        Delete Project
                     </button>
                  </div>
               </section>

            </div>
         </main>
      </div>
   );
}
