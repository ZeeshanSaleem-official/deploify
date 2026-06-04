"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { FaGithub, FaGitlab, FaBitbucket } from "react-icons/fa";
import { FiLoader, FiTrash2, FiLink } from "react-icons/fi";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { useConfirmAction } from "@/zustand/confirm-action.store";

type Connection = {
   provider: string;
   providerUsername: string;
};

const PROVIDERS = [
   {
      id: "github", name: "GitHub", icon: FaGithub,
      connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/github`
   },
   {
      id: "gitlab", name: "GitLab", icon: FaGitlab,
      connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/gitlab`
   },
   {
      id: "bitbucket", name: "Bitbucket", icon: FaBitbucket,
      connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/bitbucket`
   },
];

export default function OAuthAccountsSettings() {
   const confirmAction = useConfirmAction();
   const [connections, setConnections] = useState<Connection[]>([]);
   const [hasPassword, setHasPassword] = useState(false);
   const [isLoading, setIsLoading] = useState(true);

   const fetchConnections = useCallback(async () => {
      try {
         const res = await axiosInstance.get("/users/me/dashboard");
         setConnections(res.data.data?.connections || []);
         setHasPassword(res.data.data?.user?.hasPassword || false);
      } catch {
         toast.error("Failed to load OAuth connections.");
      } finally {
         setIsLoading(false);
      }
   }, []);

   useEffect(() => {
      fetchConnections();
   }, [fetchConnections]);

   const handleDeleteConnection = useCallback((provider: string, providerName: string) => {
      if (connections.length === 1 && !hasPassword) {
         toast.error("You must set a password in Account Settings before disconnecting your only login method.");
         return;
      }

      confirmAction({
         title: `Disconnect ${providerName}`,
         description: `Are you sure you want to disconnect your ${providerName} account? This will remove your ability to import repositories from this provider.`,
         confirmLabel: "Disconnect",
         cancelLabel: "Cancel",
         variant: "danger",
         onConfirm: async () => {
            try {
               await axiosInstance.delete(`/users/me/oauth/${provider}`);
               toast.success(`Successfully disconnected ${providerName}.`);
               setConnections(prev => prev.filter(c => c.provider !== provider));
            } catch (error: unknown) {
               const err = error as { response?: { data?: { message?: string; error?: string } } };
               const msg = err.response?.data?.message || err.response?.data?.error || `Failed to disconnect ${providerName}.`;
               toast.error(msg);
            }
         }
      });
   }, [confirmAction, connections.length, hasPassword]);

   if (isLoading) {
      return (
         <div className="px-10 py-16 flex justify-center text-white/40">
            <FiLoader className="animate-spin text-2xl" />
         </div>
      );
   }

   return (
      <div className="px-10 mt-10">
         <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
            <div className="p-6">
               <h3 className="text-[20px] font-semibold text-white mb-2">Connected Git Providers</h3>
               <p className="text-[14px] text-white/70 mb-6 max-w-2xl">
                  Connect your Git provider accounts to import repositories and trigger automatic deployments.
               </p>

               <div className="space-y-4">
                  {PROVIDERS.map(provider => {
                     const conn = connections.find(c => c.provider === provider.id);
                     const Icon = provider.icon;

                     return (
                        <div key={provider.id} className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-white/10 rounded-lg">
                           <div className="flex items-center gap-4 text-white">
                              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                 <Icon className="text-xl" />
                              </div>
                              <div>
                                 <div className="font-medium flex items-center gap-2">
                                    {provider.name}
                                    {conn && (
                                       <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 text-[10px] font-semibold uppercase tracking-wider">
                                          Connected
                                       </span>
                                    )}
                                 </div>
                                 {conn && (
                                    <div className="text-xs text-white/50 mt-0.5 flex items-center gap-1.5">
                                       <FiLink className="text-[10px]" />
                                       Connected as <span className="text-white/80 font-medium">{conn.providerUsername}</span>
                                    </div>
                                 )}
                              </div>
                           </div>

                           <div>
                              {conn ? (
                                 <button
                                    onClick={() => handleDeleteConnection(provider.id, provider.name)}
                                    className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-500 border border-red-900/50 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                                 >
                                    <FiTrash2 /> Disconnect
                                 </button>
                              ) : (
                                 <Link
                                    href={provider.connectUrl}
                                    prefetch={false}
                                    className="px-4 py-2 bg-white text-black rounded-md text-sm font-medium transition-colors hover:bg-gray-200 inline-block"
                                 >
                                    Connect
                                 </Link>
                              )}
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>
         </div>
      </div>
   );
}
