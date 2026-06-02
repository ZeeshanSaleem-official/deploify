import Link from "next/link";
import { FiExternalLink } from "react-icons/fi";
import { getUserAllProjects } from "@/actions/user.actions";
import { Project } from "@/types";
import ProjectNameForm from "@/components/ProjectNameForm";
import ProjectSlugForm from "@/components/ProjectSlugForm";
import ProjectDescriptionForm from "@/components/ProjectDescriptionForm";
import DeleteProjectCard from "@/components/DeleteProjectCard";

export default async function ProjectSettingsPage({ params }: { params: Promise<{ projectSlug: string }> }) {
   const { projectSlug } = await params;
   const projects = await getUserAllProjects();
   if (!projects) return null;

   const project = projects.find((p: Project) => p.slug === projectSlug);
   if (!project) return <div className="p-10 text-white">Project not found</div>;

   return (
      <div className="flex min-h-screen bg-black text-white selection:bg-white/30">

         {/* Main Content */}
         <main className="flex-1 flex flex-col">

            <div className="max-w-5xl w-full mx-auto p-6 md:p-10 space-y-8">

               {/* Project Name Card */}
               <ProjectNameForm
                  projectId={project.id}
                  currentName={project.name}
               />

               {/* Project Description Card */}
               <ProjectDescriptionForm
                  projectId={project.id}
                  currentDescription={project.description || ""}
               />

               {/* Preview Deployment Suffix Card */}
               <ProjectSlugForm
                  projectId={project.id}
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
               <DeleteProjectCard
                  projectId={project.id}
                  projectName={project.name}
                  createdAt={project.createdAt}
               />

            </div>
         </main>
      </div>
   );
}
