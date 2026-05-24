import { cookies } from "next/headers";
import DashbaordHeader from "@/components/DashbaordHeader";

// async function getUser(id: string) {
//    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/users/${id}`, {
//       cache: "no-store",
//    });
//    if (!res.ok) return null;
//    const data = await res.json();
//    return data.data; // Matches backend res.JSON format
// }

// async function getGithubRepos() {
//    const cookieStore = await cookies();
//    const sessionCookie = cookieStore.get("session");

//    if (!sessionCookie) return null;

//    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/github/repos`, {
//       headers: {
//          Cookie: `session=${sessionCookie.value}`,
//       },
//       cache: "no-store",
//    });
//    if (!res.ok) {
//       console.log("Failed to fetch repos:", await res.text());
//       return null;
//    }
//    const data = await res.json();
//    return data.data; // The list of repos
// }

import { FaGithub } from "react-icons/fa";
import {
   FiChevronDown, FiSearch, FiLock,
   FiPlus, FiMail, FiImage, FiBox, FiActivity, FiRefreshCw, FiUser, FiFile,
   FiMoreHorizontal, FiGitBranch
} from "react-icons/fi";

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

export default async function Dashboard() {
   const user = {
      fullName: "John Doe",
      email: "jonedoe@gmail.com",
   };
   const repos = [
      {
         id: 1,
         name: "John Doe/repo1",
         description: "Description 1",
         primaryLanguage: {
            name: "TypeScript",
            color: "#3178c6",
         },
         lastUpdated: "2022-01-01T00:00:00Z",
      },
      {
         id: 2,
         name: "John Doe/repo2",
         description: "Description 2",
         primaryLanguage: {
            name: "Python",
            color: "#3572A5",
         },
         lastUpdated: "2022-01-01T00:00:00Z",
      },
      {
         id: 3,
         name: "John Doe/repo3",
         description: "Description 3",
         primaryLanguage: {
            name: "JavaScript",
            color: "#F7DF1E",
         },
         lastUpdated: "2022-01-01T00:00:00Z",
      },
   ];

   if (!user) return (
      <div className="text-white">
         <h1>User not found</h1>
      </div>
   );

   return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">

         <div className="max-w-6xl mx-auto">

            <DashbaordHeader />

            {/* ---- Main content ---- */}
            <main>
               <div className="mb-12">
                  <div className="flex items-center justify-between mb-6">
                     <h2 className="text-3xl font-bold tracking-tight">Let's build something new</h2>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className="relative w-full">
                        <FiPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-lg" />
                        <input
                           type="text"
                           placeholder="Enter a public Git repository URL..."
                           className="w-full pl-12 pr-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/40"
                        />
                     </div>

                     <button className="px-8 py-2 font-bold bg-white text-black rounded-lg transition-all">
                        Deploy
                     </button>
                  </div>

               </div>

               <div className="flex flex-col xl:flex-row gap-10">
                  <div className="flex-1 xl:w-3/5">
                     <h2 className="text-3xl font-bold mb-8 tracking-tight">Import Git Repository</h2>

                     {repos && repos.length > 0 ? (
                        <>
                           <div className="flex flex-col md:flex-row gap-4 mb-6">
                              <button className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-lg w-full md:w-64 hover:bg-[#111111] transition-colors">
                                 <div className="flex items-center gap-2">
                                    <FaGithub className="text-lg" />
                                    <span className="text-sm font-medium">{user.fullName || 'GitHub User'}</span>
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

                           <div className="border border-white/10 rounded-xl overflow-hidden bg-[#050505]">
                              {repos.map((repo: any, index: number) => (
                                 <div key={repo.id} className={`flex items-center justify-between p-4 ${index !== repos.length - 1 ? 'border-b border-white/10' : ''} hover:bg-white/5 transition-colors`}>
                                    <div className="flex items-center gap-4">
                                       {/* Icon */}
                                       <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center bg-black/50 text-white/70 overflow-hidden">
                                          {repo.language === 'TypeScript' || repo.language === 'JavaScript' || repo.language === 'CSS' ? (
                                             <span className="text-xl font-serif italic">N</span>
                                          ) : repo.language === 'Go' ? (
                                             <span className="text-[10px] font-bold text-cyan-500 tracking-tighter">GO</span>
                                          ) : (
                                             <span className="text-sm font-bold">{repo.name.charAt(0).toUpperCase()}</span>
                                          )}
                                       </div>

                                       <div className="flex items-center gap-2">
                                          <span className="font-semibold text-[15px]">{repo.name}</span>
                                          {repo.private && <FiLock className="text-white/40 text-sm ml-1" />}
                                          <span className="text-white/40 text-sm flex items-center gap-2 ml-1">
                                             <span className="w-1 h-1 bg-white/30 rounded-full inline-block"></span>
                                             {formatTimeAgo(repo.updated_at)}
                                          </span>
                                       </div>
                                    </div>

                                    <button className="px-4 py-2 bg-white text-black hover:bg-gray-200 rounded-md text-sm font-semibold transition-colors">
                                       Import
                                    </button>
                                 </div>
                              ))}
                           </div>
                        </>
                     ) : repos ? (
                        <div className="text-white/40 p-8 text-center border border-white/10 rounded-xl bg-[#0a0a0a]">
                           You don't have any repositories yet.
                        </div>
                     ) : (
                        <div className="text-white/40 p-8 text-center border border-white/10 rounded-xl bg-[#0a0a0a]">
                           Please connect your GitHub account to view repositories.
                        </div>
                     )}

                     <div className="mt-8 pt-8 border-t border-white/10">
                        <div className="flex items-center justify-between">
                           <div className="flex items-start gap-4">
                              <div className="mt-1">
                                 <FiFile className="text-white/60 text-xl" />
                              </div>
                              <div>
                                 <h3 className="font-semibold text-[15px] mb-1">Create Empty Project</h3>
                                 <p className="text-sm text-white/50">
                                    Skip Git setup and instantly access Web Analytics, Speed Insights, and other Vercel products.
                                 </p>
                              </div>
                           </div>
                           <button className="px-4 py-2 bg-[#0a0a0a] border border-white/10 hover:bg-white/5 rounded-md text-sm font-medium transition-colors whitespace-nowrap ml-4">
                              Create Empty Project
                           </button>
                        </div>
                     </div>
                  </div>

                  {/* Right side: Projects */}
                  <div className="flex-1 xl:w-2/5 mt-10 xl:mt-0">
                     <h2 className="text-[16px] font-semibold mb-5 tracking-tight">Projects</h2>

                     <div className="space-y-4">
                        {/* Project 1 */}
                        <div className="border border-white/10 rounded-xl p-5 bg-[#0a0a0a] hover:bg-white/5 transition-colors">
                           <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2L22 20H2Z" /></svg>
                                 </div>
                                 <div>
                                    <h3 className="text-[15px] font-semibold text-white leading-snug">deploify-sgs4</h3>
                                    <a href="#" className="text-[13px] text-white/50 hover:underline">deploify-sgs4.vercel.app</a>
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
                              Ismail-047/deploify
                           </div>

                           <div>
                              <p className="text-sm font-semibold text-white mb-0.5">Initial Commit</p>
                              <p className="text-xs text-white/50 flex items-center gap-1">
                                 Jan 10 on <FiGitBranch className="text-[10px]" /> main
                              </p>
                           </div>
                        </div>

                        {/* Project 2 */}
                        <div className="border border-white/10 rounded-xl p-5 bg-[#0a0a0a] hover:bg-white/5 transition-colors">
                           <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-black border border-white/20 flex items-center justify-center">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 2L22 20H2Z" /></svg>
                                 </div>
                                 <div>
                                    <h3 className="text-[15px] font-semibold text-white leading-snug">next-auth-v5-mongo</h3>
                                    <a href="#" className="text-[13px] text-white/50 hover:underline">next-auth-v5-mongo.vercel.app</a>
                                 </div>
                              </div>
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full border border-[#0070f3]/30 flex items-center justify-center bg-[#0070f3]/10 text-[#0070f3] cursor-pointer">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                 </div>
                                 <div className="text-white/60 hover:text-white transition-colors cursor-pointer">
                                    <FiMoreHorizontal className="text-xl" />
                                 </div>
                              </div>
                           </div>

                           <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-white/80 mb-3">
                              <FaGithub className="text-[13px]" />
                              Ismail-047/next-auth-v5-m...
                           </div>

                           <div>
                              <p className="text-sm font-semibold text-white mb-0.5 truncate max-w-[280px]">Fix: Build Error useTransition (request-passowrd-reset)</p>
                              <p className="text-xs text-white/50 flex items-center gap-1">
                                 Mar 11 on <FiGitBranch className="text-[10px]" /> main
                              </p>
                           </div>
                        </div>

                        {/* Project 3 */}
                        <div className="border border-white/10 rounded-xl p-5 bg-[#0a0a0a] hover:bg-white/5 transition-colors">
                           <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-black border border-[#0070f3] flex items-center justify-center text-white text-[12px] font-serif font-bold italic">
                                    M1
                                 </div>
                                 <div>
                                    <h3 className="text-[15px] font-semibold text-white leading-snug">ismail-portfolio</h3>
                                    <a href="#" className="text-[13px] text-white/50 hover:underline">themuhammadismail.com</a>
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
                              Ismail-047/portfolio
                           </div>

                           <div>
                              <p className="text-sm font-semibold text-white mb-0.5">Updated Resume</p>
                              <p className="text-xs text-white/50 flex items-center gap-1">
                                 6/25/25 on <FiGitBranch className="text-[10px]" /> main
                              </p>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </main>
         </div>

      </div>
   );
}