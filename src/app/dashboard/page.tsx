import DashbaordHeader from "@/components/DashbaordHeader";
import DeployInput from "@/components/DeployInput";
import { FaGithub } from "react-icons/fa";
import { FiChevronDown, FiSearch, FiActivity, FiMoreHorizontal, FiGitBranch } from "react-icons/fi";
import { cookies } from "next/headers";
import Link from "next/link";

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

async function getDashboardData() {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return null;

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users/me/dashboard`, {
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         cache: "no-store"
      });

      if (!res.ok) return null;
      const json = await res.json();
      return json.data; // { user: {email, fullName, avatarUrl}, connections: [], projects: [] }
   } catch {
      return null;
   }
}

export default async function Dashboard() {
   const data = await getDashboardData();

   if (!data) return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white p-10">
         <h1 className="text-2xl font-bold">Failed to load dashboard data. Please log in again.</h1>
      </div>
   );

   const { user, connections, projects } = data;

   // Check if we have a GitHub connection
   const githubConnection = connections.find((c: { provider: string, providerUsername: string }) => c.provider === 'github');

   return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black">
         <DashbaordHeader user={user} />

         {/* ---- Main content ---- */}
         <main className="text-white px-6">
            <div className="mb-12">
               <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-bold tracking-tight">Let&apos;s build something new</h2>
               </div>

               <DeployInput />
            </div>

            <div className="flex flex-col xl:flex-row gap-8">
               <div className="flex-1 xl:w-3/5">
                  <h2 className="text-xs font-semibold mb-3 tracking-widest text-white/50">CREATE NEW PROJECT</h2>

                  {githubConnection ? (
                     <>
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                           <button className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-lg w-full md:w-64 hover:bg-[#111111] transition-colors">
                              <div className="flex items-center gap-2">
                                 <FaGithub className="text-lg" />
                                 <span className="text-sm font-medium">{githubConnection.providerUsername}</span>
                              </div>
                              <FiChevronDown className="text-white/50" />
                           </button>

                           <div className="relative flex-1">
                              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                              <input
                                 type="text"
                                 placeholder="Search..."
                                 className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/30"
                              />
                           </div>
                        </div>

                        <div className="border border-white/10 rounded-xl overflow-hidden bg-[#050505] p-8 text-center text-white/40">
                           Repositories fetching logic goes here...
                        </div>
                     </>
                  ) : (
                     <div className="text-white/40 p-8 text-center border border-white/10 rounded-xl bg-[#0a0a0a] flex flex-col items-center justify-center space-y-4">
                        <FaGithub className="text-4xl text-white/20" />
                        <p>Please connect your GitHub account to view repositories.</p>
                        <Link href="/api/v1/oauth/github" prefetch={false} className="px-6 py-2.5 font-semibold bg-white text-black rounded-lg transition-all hover:bg-gray-200">
                           Connect GitHub
                        </Link>
                     </div>
                  )}

                  <div className="my-10 h-px border-t border-white/10" />

                  <div className="mb-10">
                     <h2 className="text-xs font-semibold mb-3 tracking-widest text-white/50">GET STARTED WITH OUR BOILERPLATES</h2>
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
               <div className="flex-1 xl:w-2/5 mt-10 xl:mt-0">
                  <h2 className="text-xs font-semibold mb-5 tracking-widest text-white/50">RECENT PROJECTS</h2>

                  {projects.length === 0 ? (
                     <div className="text-white/40 p-8 text-center border border-white/10 rounded-xl bg-[#0a0a0a]">
                        You haven&apos;t deployed any projects yet.
                     </div>
                  ) : (
                     <div className="space-y-4">
                        {projects.map((project: { id: string, name: string, slug: string, gitRepoUrl: string, gitBranch: string, isMonorepo: boolean, createdAt: string }) => (
                           <Link href={`/dashboard/projects/${project.id}`} key={project.id} className="block border border-white/10 rounded-xl p-5 bg-[#0a0a0a] hover:bg-white/5 transition-colors">
                              <div className="flex items-start justify-between mb-4">
                                 <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center">
                                       <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2L22 20H2Z" /></svg>
                                    </div>
                                    <div>
                                       <h3 className="text-[15px] font-semibold text-white leading-snug">{project.name}</h3>
                                       <span className="text-[13px] text-white/50 hover:underline">{project.slug}.yourdomain.com</span>
                                    </div>
                                 </div>
                                 <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer">
                                       <FiActivity className="text-[15px]" />
                                    </div>
                                    <div className="text-white/60 hover:text-white transition-colors cursor-pointer">
                                       <FiMoreHorizontal className="text-xl" />
                                    </div>
                                 </div>
                              </div>

                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-white/80 mb-3">
                                 <FaGithub className="text-[13px]" />
                                 {project.gitRepoUrl.replace("https://github.com/", "")}
                              </div>

                              <div>
                                 {project.isMonorepo && (
                                    <p className="text-sm font-semibold mb-0.5 text-blue-400">Monorepo</p>
                                 )}
                                 <p className="text-xs text-white/50 flex items-center gap-1 mt-1">
                                    {formatTimeAgo(project.createdAt)} on <FiGitBranch className="text-[10px]" /> {project.gitBranch}
                                 </p>
                              </div>
                           </Link>
                        ))}
                     </div>
                  )}
               </div>
            </div>
         </main>
      </div>
   );
}