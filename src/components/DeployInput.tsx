"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiPlus } from "react-icons/fi";

export default function DeployInput() {
   const router = useRouter();
   const [repoUrl, setRepoUrl] = useState("");

   const handleDeploy = () => {
      if (!repoUrl) return;
      router.push(`/new-project?url=${encodeURIComponent(repoUrl)}`);
   };

   return (
      <div className="flex flex-col">
         <h2 className="text-xs font-semibold mb-5 tracking-widest text-white">LET&apos;S BUILD SOMETHING NEW</h2>
         <div className="flex gap-5 w-full">
            <div className="relative w-full">
               <FiPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-lg" />
               <input
                  type="text"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleDeploy()}
                  placeholder="Enter a public Git repository URL..."
                  className="w-full pl-12 pr-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/40"
               />
            </div>

            <button
               onClick={handleDeploy}
               disabled={!repoUrl}
               className="px-12 py-2 font-bold bg-white text-black rounded-lg transition-all disabled:opacity-50 hover:bg-gray-200"
            >
               Deploy
            </button>
         </div>
      </div>
   );
}
