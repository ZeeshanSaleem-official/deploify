"use client";

import { useConfirmAction } from "@/zustand/confirm-action.store";
import { deleteProject } from "@/actions/project.actions";
import { formatTimeAgo } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function DeleteProjectCard({ projectId, projectName, createdAt }: { projectId: string, projectName: string, createdAt: string }) {
   const confirmAction = useConfirmAction();
   const router = useRouter();

   const handleDelete = () => {
      confirmAction({
         title: "Delete Project",
         description: `Are you sure you want to delete ${projectName}? This action is permanent and cannot be undone.`,
         confirmLabel: "Delete Project",
         cancelLabel: "Cancel",
         variant: "danger",
         onConfirm: async () => {
            const result = await deleteProject(projectId);
            if (result && result.error) {
               toast.error(result.error);
            } else {
               toast.success("Project deleted successfully.");
               router.push("/dashboard/projects");
            }
         }
      });
   };

   return (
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
                  <span className="text-[14px] font-medium text-white">{projectName}</span>
                  <span className="text-[12px] text-white/50">Last updated {formatTimeAgo(createdAt)}</span>
               </div>
            </div>
         </div>
         <div className="bg-[#2a0808]/40 border-t border-red-500/40 px-6 py-3 flex justify-end">
            <button 
               onClick={handleDelete}
               className="bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium px-4 py-1.5 rounded-md transition-colors"
            >
               Delete Project
            </button>
         </div>
      </section>
   );
}
