"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { updateProjectName } from "@/actions/project.actions";

export default function ProjectNameForm({ projectId, currentName }: { projectId: string, currentName: string }) {
   const [isPending, startTransition] = useTransition();

   const handleSubmit = (formData: FormData) => {
      const newName = formData.get("name") as string;
      if (!newName || newName.trim() === "") {
         toast.error("Project name cannot be empty.");
         return;
      }
      
      startTransition(async () => {
         const result = await updateProjectName(projectId, newName);
         if (result && result.error) {
            toast.error(result.error);
         } else {
            toast.success("Project name updated successfully.");
         }
      });
   };

   return (
      <form action={handleSubmit} className="border border-white/10 rounded-xl bg-black overflow-hidden flex flex-col">
         <div className="p-6">
            <h2 className="text-[18px] font-semibold text-white mb-2">Project Name</h2>
            <p className="text-[14px] text-white/60 mb-5">
               Used to identify your Project on the Dashboard, and in the URL of your Deployments.
            </p>

            <div className="flex items-center border border-white/10 rounded-lg overflow-hidden bg-black focus-within:border-white/30 transition-colors w-full max-w-2xl">
               <div className="px-3 py-2 bg-[#0a0a0a] border-r border-white/10 text-white/40 text-[14px] whitespace-nowrap">
                  deploify.cloud/projects/
               </div>
               <input
                  name="name"
                  type="text"
                  defaultValue={currentName}
                  className="flex-1 bg-transparent text-white px-3 py-2 text-[14px] outline-none disabled:opacity-50"
                  disabled={isPending}
               />
            </div>
         </div>
         <div className="bg-[#0a0a0a] border-t border-white/10 px-6 py-3 flex items-center justify-end mt-2">
            <button 
               type="submit" 
               disabled={isPending}
               className="bg-white hover:bg-gray-100 text-black text-[13px] font-medium px-4 py-1.5 rounded-md transition-colors disabled:opacity-75 flex items-center justify-center min-w-[70px]"
            >
               {isPending ? (
                  <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
               ) : (
                  "Save"
               )}
            </button>
         </div>
      </form>
   );
}
