"use client";
import { env } from "@/config/env";
import { FaGithub, FaGitlab, FaBitbucket } from "react-icons/fa";

type IProvider = "github" | "gitlab" | "bitbucket";

export default function SocialLoginForm() {

   const handleSocialLogin = (provider: IProvider) => {
      const backendUrl = `${env.NEXT_PUBLIC_BACKEND_URL}/api/v1`;

      window.location.href = `${backendUrl}/oauth/${provider}`;
   };

   return (
      <div className="space-y-4">

         <button
            onClick={() => handleSocialLogin("github")}
            className="w-full flex items-center justify-center gap-3 px-4 py-2 text-sm font-medium rounded-lg border border-gray-800 bg-[#111111] hover:bg-[#151515] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition"
            aria-label="Continue with Github">

            <FaGithub size={20} />

            <span className="flex items-center justify-center gap-2">
               Continue with Github
            </span>
         </button>

         <button
            onClick={() => handleSocialLogin("gitlab")}
            className="w-full flex items-center justify-center gap-3 px-4 py-2 text-sm font-medium rounded-lg border border-gray-800 bg-[#111111] hover:bg-[#151515] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition"
            aria-label="Continue with Gitlab">

            <FaGitlab size={20} color="#FC6D26" />

            <span className="flex items-center justify-center gap-2">
               Continue with Gitlab
            </span>
         </button>

         <button
            onClick={() => handleSocialLogin("bitbucket")}
            className="w-full flex items-center justify-center gap-3 px-4 py-2 text-sm font-medium rounded-lg border border-gray-800 bg-[#111111] hover:bg-[#151515] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition"
            aria-label="Continue with Bitbucket">

            <FaBitbucket size={20} color="#2684FF" />

            <span className="flex items-center justify-center gap-2">
               Continue with Bitbucket
            </span>
         </button>

      </div>
   );
}
