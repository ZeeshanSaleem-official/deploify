import Link from "next/link";
import DeployInput from "@/components/DeployInput";
import RepositoryBrowser from "@/components/RepositoryBrowser";
import { getUser, getUserAllProjects } from "@/actions/user.actions";
import ProjectCard from "@/components/ProjectCard";
import { Project } from "@/types";
import { SiNextdotjs, SiExpress, SiVite, SiReact, SiVuedotjs } from "react-icons/si";

const BOILERPLATES = [
   {
      id: 'nextjs',
      name: 'Next.js Boilerplate',
      description: 'Get started with Next.js and React.',
      url: 'https://github.com/ixismail/nextjs-boilerplate.git',
      icon: (
         <div className="w-12 h-12 rounded-full border border-white/10 bg-black flex items-center justify-center shrink-0">
            <SiNextdotjs className="text-[22px] text-white" />
         </div>
      )
   },
   {
      id: 'express',
      name: 'Express.js',
      description: 'Get started with Express.js.',
      url: 'https://github.com/ixismail/rest-api-node.git',
      icon: (
         <div className="w-12 h-12 rounded-full border border-white/10 bg-[#111111] flex items-center justify-center shrink-0">
            <SiExpress className="text-[22px] text-white" />
         </div>
      )
   },
   {
      id: 'vite-react',
      name: 'Vite + React',
      description: 'Get started with Vite and React.',
      url: 'https://github.com/ixismail/react-boilerplate.git',
      icon: (
         <div className="flex -space-x-6 shrink-0">
            <div className="w-12 h-12 rounded-full border-2 border-[#0a0a0a] bg-[#111] flex items-center justify-center relative z-0">
               <SiVite className="text-[22px] text-[#646CFF]" />
            </div>
            <div className="w-12 h-12 rounded-full border-2 border-[#0a0a0a] bg-black flex items-center justify-center relative z-10">
               <SiReact className="text-[22px] text-[#61DAFB]" />
            </div>
         </div>
      )
   },
   {
      id: 'vite-vue',
      name: 'Vite + Vue',
      description: 'Get started with Vite and Vue.',
      url: 'https://github.com/ixismail/vue-boilerplate.git',
      icon: (
         <div className="flex -space-x-6 shrink-0">
            <div className="w-12 h-12 rounded-full border-2 border-[#0a0a0a] bg-[#111] flex items-center justify-center relative z-0">
               <SiVite className="text-[22px] text-[#646CFF]" />
            </div>
            <div className="w-12 h-12 rounded-full border-2 border-[#0a0a0a] bg-black flex items-center justify-center relative z-10">
               <SiVuedotjs className="text-[22px] text-[#4FC08D]" />
            </div>
         </div>
      )
   }
];

export default async function Dashboard() {
   const userData = await getUser();
   const projects = await getUserAllProjects();

   if (!userData || !projects) return null; // handled by layout usually, but good practice to check

   const { connections } = userData;

   return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black">

         {/* ---- Main content ---- */}
         <main className="px-6 py-8 max-w-7xl mx-auto w-full text-white">
            <div className="mb-12">
               <div className="flex items-center justify-between mb-8">
                  <div>
                     <h2 className="text-3xl font-bold tracking-tight mb-2">Overview</h2>
                     <p className="text-white/50">Deploy a new project from a repository or start with a boilerplate.</p>
                  </div>
               </div>

               <DeployInput />
            </div>

            <div className="grid grid-cols-5 flex-1 gap-5">
               <div className="col-span-2 flex-1">
                  <h2 className="text-xs font-semibold mb-5 tracking-widest text-white">CREATE NEW PROJECT</h2>

                  <RepositoryBrowser connections={connections} />

                  <div className="my-10 h-px border-t border-white/10" />

                  <div className="mb-10">
                     <h2 className="text-xs font-semibold mb-3 tracking-widest text-white">GET STARTED WITH OUR BOILERPLATES</h2>
                     <div className="flex flex-col space-y-3">
                        {BOILERPLATES.map((bp) => (
                           <div key={bp.id} className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-white/10 rounded-xl hover:border-white/20 transition-colors">
                              <div className="flex items-center gap-2">
                                 {bp.icon}
                                 <div>
                                    <h3 className="text-[15px] font-semibold text-white">{bp.name}</h3>
                                    <p className="text-[13px] text-white/50">{bp.description}</p>
                                 </div>
                              </div>
                              <Link
                                 href={`/new-project?url=${encodeURIComponent(bp.url)}`}
                                 className="px-5 py-1.5 bg-transparent hover:bg-white/5 border border-white/10 rounded-lg text-[13px] font-medium transition-colors"
                              >
                                 Deploy
                              </Link>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

               {/* Right side: Projects */}
               <div className="col-span-3 flex-1 mt-10 xl:mt-0">
                  <h2 className="text-xs font-semibold mb-5 tracking-widest text-white">RECENT PROJECTS</h2>

                  {projects.length === 0 ? (
                     <div className="text-white/40 py-8 px-4 min-h-72 flex flex-col justify-center items-center text-center border border-white/10 rounded-xl bg-[#0a0a0a]">
                        You haven&apos;t deployed any projects yet.
                     </div>
                  ) : (
                     <div className="space-y-4">
                        {projects.map((project: Project) => (
                           <ProjectCard key={project.id} project={project} />
                        ))}
                     </div>
                  )}
               </div>
            </div>

         </main>

      </div>
   );
}