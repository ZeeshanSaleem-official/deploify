import DashbaordHeader from "@/components/DashbaordHeader";
import DeployInput from "@/components/DeployInput";
import RepositoryBrowser from "@/components/RepositoryBrowser";
import { getDashboardData } from "@/actions/get_dashboard_data";
import ProjectCard from "@/components/ProjectCard";

export default async function Dashboard() {
   const data = await getDashboardData();

   if (!data) return null; // handled by layout usually, but good practice to check

   const { user, connections, projects } = data;

   return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black">

         {/* ---- Main content ---- */}
         <main className="text-white px-6">
            <div className="mb-12">
               <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold tracking-tight">Let&apos;s build something new</h2>
               </div>

               <DeployInput />
            </div>

            <div className="grid grid-cols-5 flex-1 gap-5">
               <div className="col-span-2 flex-1">
                  <h2 className="text-xs font-semibold mb-5 tracking-widest text-white/80">CREATE NEW PROJECT</h2>

                  <RepositoryBrowser connections={connections} />

                  <div className="my-10 h-px border-t border-white/10" />

                  <div className="mb-10">
                     <h2 className="text-xs font-semibold mb-3 tracking-widest text-white/80">GET STARTED WITH OUR BOILERPLATES</h2>
                     <div className="flex flex-col space-y-3">
                        {/* Next.js Boilerplate */}
                        <div className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-white/10 rounded-xl hover:border-white/20 transition-colors">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full border border-white/10 bg-black flex items-center justify-center shrink-0">
                                 <svg viewBox="0 0 180 180" width="22" height="22" fill="white">
                                    <path d="M149.508 157.619l-79.6-104.593v100.9h-18v-126.3h16.292l82.808 108.993-1.5 1zm-19.4-126.3h18v126.3h-18z" />
                                 </svg>
                              </div>
                              <div>
                                 <h3 className="text-[15px] font-semibold text-white">Next.js Boilerplate</h3>
                                 <p className="text-[13px] text-white/50">Get started with Next.js and React.</p>
                              </div>
                           </div>
                           <button className="px-5 py-1.5 bg-transparent hover:bg-white/5 border border-white/10 rounded-lg text-[13px] font-medium transition-colors">
                              Deploy
                           </button>
                        </div>

                        {/* Express.js */}
                        <div className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-white/10 rounded-xl hover:border-white/20 transition-colors">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full border border-white/10 bg-[#111111] flex items-center justify-center shrink-0">
                                 <span className="text-white/70 font-mono text-xs">API</span>
                              </div>
                              <div>
                                 <h3 className="text-[15px] font-semibold text-white">Express.js</h3>
                                 <p className="text-[13px] text-white/50">Get started with Express.js.</p>
                              </div>
                           </div>
                           <button className="px-5 py-1.5 bg-transparent hover:bg-white/5 border border-white/10 rounded-lg text-[13px] font-medium transition-colors">
                              Deploy
                           </button>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Right side: Projects */}
               <div className="col-span-3 flex-1 mt-10 xl:mt-0">
                  <h2 className="text-xs font-semibold mb-5 tracking-widest text-white/80">RECENT PROJECTS</h2>

                  {projects.length === 0 ? (
                     <div className="text-white/40 py-8 px-4 min-h-72 flex flex-col justify-center items-center text-center border border-white/10 rounded-xl bg-[#0a0a0a]">
                        You haven&apos;t deployed any projects yet.
                     </div>
                  ) : (
                     <div className="space-y-4">
                        {projects.map((project: { id: string, name: string, slug: string, gitRepoUrl: string, gitBranch: string, isMonorepo: boolean, isFavorite: boolean, createdAt: string }) => (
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