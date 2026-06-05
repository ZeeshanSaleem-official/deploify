"use client";

import { useState } from "react";
import { FiTrash2, FiPlus, FiChevronDown, FiEye, FiEyeOff } from "react-icons/fi";
import { EnvVar } from "@/types";
import { createProjectEnvVar, deleteProjectEnvVar } from "@/actions/project.actions";
import { useRouter } from "next/navigation";
import { SiVercel } from "react-icons/si";

interface EnvManagerProps {
   projectId: string;
   serviceId?: string; // If undefined, it's a project-wide env var
   envVars: EnvVar[];
   projectName: string;
   serviceName?: string;
}

export default function EnvManager({ projectId, serviceId, envVars, projectName, serviceName }: EnvManagerProps) {
   const [key, setKey] = useState("");
   const [value, setValue] = useState("");
   const [isSecret, setIsSecret] = useState(true);
   const [isAdding, setIsAdding] = useState(false);
   const [showAddForm, setShowAddForm] = useState(false);
   const [isExpanded, setIsExpanded] = useState(false);
   const [visibleValues, setVisibleValues] = useState<Record<string, boolean>>({});
   const router = useRouter();

   const toggleVisibility = (id: string) => {
      setVisibleValues(prev => ({ ...prev, [id]: !prev[id] }));
   };

   const handleAdd = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsAdding(true);
      await createProjectEnvVar(projectId, {
         key,
         value,
         isSecret,
         serviceId: serviceId || "",
         target: ["production"]
      });
      setKey("");
      setValue("");
      setIsAdding(false);
      setShowAddForm(false);
      router.refresh();
   };

   const handleDelete = async (envId: string) => {
      if (!confirm("Are you sure you want to delete this environment variable?")) return;
      await deleteProjectEnvVar(projectId, envId);
      router.refresh();
   };

   return (
      <div className="bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden relative">
         {/* Header */}
         <div className="flex items-center justify-between p-4 bg-white/5 border-b border-white/20">
            <div className="flex items-center gap-3">
               <h3 className="font-semibold text-sm text-white/90">
                  {serviceName ? serviceName : projectName}
               </h3>
               <span className="text-xs text-white/40">{envVars.length}</span>
            </div>
            <button
               onClick={() => setShowAddForm(!showAddForm)}
               className="text-xs text-white/60 hover:text-white transition-colors flex items-center gap-1 bg-white/5 px-2 py-1 rounded"
            >
               <FiPlus /> Add
            </button>
         </div>

         {/* Add Form */}
         {showAddForm && (
            <div className="p-4 border-b border-white/5 bg-[#111111]">
               <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1">
                     <label className="block text-xs text-white/50 mb-1">Key</label>
                     <input
                        type="text"
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                        placeholder="e.g. DATABASE_URL"
                        className="w-full bg-black border border-white/10 rounded px-3 py-1.5 text-sm text-white outline-none focus:border-white/30"
                        required
                     />
                  </div>
                  <div className="flex-1">
                     <label className="block text-xs text-white/50 mb-1">Value</label>
                     <input
                        type={isSecret ? "password" : "text"}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder="e.g. postgres://..."
                        className="w-full bg-black border border-white/10 rounded px-3 py-1.5 text-sm text-white outline-none focus:border-white/30"
                        required
                     />
                  </div>
                  <div className="flex items-center h-[34px] px-2">
                     <label className="flex items-center gap-2 cursor-pointer text-xs text-white/70">
                        <input
                           type="checkbox"
                           checked={isSecret}
                           onChange={(e) => setIsSecret(e.target.checked)}
                           className="rounded border-white/10 bg-white/5 text-white"
                        />
                        Secret
                     </label>
                  </div>
                  <button
                     type="submit"
                     disabled={isAdding}
                     className="h-[34px] px-4 bg-white text-black text-xs font-medium rounded hover:bg-white/90 disabled:opacity-50"
                  >
                     {isAdding ? "Adding..." : "Add Variable"}
                  </button>
               </form>
            </div>
         )}

         {/* Env Vars List */}
         <div className="flex flex-col">
            {envVars.length === 0 && !showAddForm ? (
               <div className="text-center py-6 text-xs text-white/30">
                  No variables found.
               </div>
            ) : (
               (isExpanded ? envVars : envVars.slice(0, 5)).map((env) => (
                  <div key={env.id} className="group flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                     <div className="flex items-center gap-4 w-1/2">
                        <div className="font-mono text-xs font-semibold text-white/90">
                           {env.key}
                        </div>
                     </div>
                     <div className="flex items-center justify-end gap-6 w-1/2">
                        <div className="font-mono text-xs text-white/50 flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap sm:flex">
                           <span>{visibleValues[env.id] || !env.isSecret ? env.value : "••••••••••••••••"}</span>
                           {env.isSecret && (
                              <button onClick={() => toggleVisibility(env.id)} className="text-white/40 hover:text-white transition-colors shrink-0">
                                 {visibleValues[env.id] ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                              </button>
                           )}
                        </div>
                        <div className="text-xs text-white/40">
                           {/* Format date (simplified) */}
                           {new Date(env.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }).replace(',', '')}
                        </div>
                        <button
                           onClick={() => handleDelete(env.id)}
                           className="p-1.5 text-white/40 hover:text-red-500 hover:bg-red-500/10 rounded transition-all"
                           title="Delete"
                        >
                           <FiTrash2 size={14} />
                        </button>
                     </div>
                  </div>
               ))
            )}
         </div>

         {/* Show More Button (Decorative/Functional) */}
         {envVars.length > 5 && (
            <div className={`absolute bottom-0 left-0 right-0 flex justify-center py-2 bg-linear-to-t from-[#0a0a0a] to-transparent ${isExpanded ? 'relative bg-none pt-4' : 'pointer-events-none'}`}>
               <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="pointer-events-auto flex items-center gap-2 bg-[#111111] border border-white/10 text-xs text-white/80 hover:text-white px-4 py-1.5 rounded-full shadow-lg transition-colors"
               >
                  {isExpanded ? "Show Less" : "Show More"} <FiChevronDown className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
               </button>
            </div>
         )}
         {!isExpanded && envVars.length > 5 && <div className="h-10"></div>}
      </div>
   );
}
