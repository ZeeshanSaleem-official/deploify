"use client";

import { useState, useEffect } from "react";
import { SiPostgresql, SiMysql, SiMongodb, SiRedis } from "react-icons/si";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createDatabaseSchema, CreateDatabaseSchemaType } from "@/zod/database.zod";
import { provisionDatabase, getUserDatabases, deleteUserDatabase } from "@/actions/database.actions";
import { FiCopy, FiCheck, FiExternalLink, FiEye, FiEyeOff, FiTrash } from "react-icons/fi";
import { useConfirmStore } from "@/zustand/confirm-action.store";
import { IconType } from "react-icons";

type Engine = "postgres" | "mysql" | "mongodb" | "redis";

interface UserDatabase {
   id: string;
   dbName: string;
   engine: string;
   connectionUrl: string;
   createdAt: string;
}

const engines: { id: Engine; name: string; icon: IconType; color: string }[] = [
   { id: "postgres", name: "PostgreSQL", icon: SiPostgresql, color: "text-[#336791]" },
   { id: "mysql", name: "MySQL", icon: SiMysql, color: "text-[#4479A1]" },
   { id: "mongodb", name: "MongoDB", icon: SiMongodb, color: "text-[#47A248]" },
   { id: "redis", name: "Redis", icon: SiRedis, color: "text-[#DC382D]" },
];

export default function StoragePage() {
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [databases, setDatabases] = useState<UserDatabase[]>([]);
   const [isLoadingDbs, setIsLoadingDbs] = useState(true);
   const [errorMsg, setErrorMsg] = useState("");
   const [copiedId, setCopiedId] = useState<string | null>(null);
   const [visibleUrls, setVisibleUrls] = useState<Record<string, boolean>>({});
   const confirmAction = useConfirmStore(s => s.confirmAction);


   const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<CreateDatabaseSchemaType>({
      resolver: zodResolver(createDatabaseSchema),
      defaultValues: {
         engine: "postgres",
         name: "",
         password: "",
      },
   });

   const selectedEngine = watch("engine");

   const fetchDatabases = async () => {
      setIsLoadingDbs(true);
      const res = await getUserDatabases();
      if (res.success && res.data) {
         setDatabases(res.data);
      }
      setIsLoadingDbs(false);
   };

   useEffect(() => {
      fetchDatabases();
   }, []);

   const onSubmit = async (data: CreateDatabaseSchemaType) => {
      setErrorMsg("");
      setIsSubmitting(true);

      const res = await provisionDatabase(data);
      if (res.error) {
         setErrorMsg(res.error);
         setIsSubmitting(false);
         return;
      }

      reset();
      await fetchDatabases();
      setIsSubmitting(false);
   };

   const copyToClipboard = (id: string, text: string) => {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
   };

   const handleDelete = (id: string, dbName: string) => {
      confirmAction({
         title: "Delete Database",
         description: `Are you sure you want to completely delete "${dbName}"? This action cannot be undone and all data will be permanently lost.`,
         variant: "danger",
         confirmLabel: "Delete Database",
         onConfirm: async () => {
            const res = await deleteUserDatabase(id);
            if (res.error) {
               setErrorMsg(res.error);
            } else {
               await fetchDatabases();
            }
         }
      });
   };

   return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
         <main className="px-6 py-8 max-w-7xl mx-auto w-full pb-20">
         <div className="flex items-center justify-between mb-8">
            <div>
               <h2 className="text-3xl font-bold tracking-tight mb-2">Storage</h2>
               <p className="text-white/50">Provision and manage high-performance databases for your projects.</p>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* Form Section */}
            <div className="lg:col-span-2">
               <h2 className="text-xs font-semibold mb-5 tracking-widest text-white/80">CREATE NEW DATABASE</h2>
               <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 p-6 bg-[#0a0a0a] border border-white/10 rounded-2xl">

                  {errorMsg && (
                     <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-lg text-sm">
                        {errorMsg}
                     </div>
                  )}

                  {/* Engine Selection */}
                  <div>
                     <label className="block text-sm font-medium text-white/70 mb-4">Database Engine</label>
                     <div className="grid grid-cols-2 gap-3">
                        {engines.map((engine) => {
                           const Icon = engine.icon;
                           const isSelected = selectedEngine === engine.id;
                           return (
                              <button
                                 key={engine.id}
                                 type="button"
                                 onClick={() => setValue("engine", engine.id, { shouldValidate: true })}
                                 className={`group flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200 ${isSelected
                                    ? "bg-white/10 border-white/30 scale-[1.02] shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                                    : "bg-black border-white/10 hover:border-white/20 hover:bg-white/5"
                                    }`}
                              >
                                 <Icon className={`text-2xl mb-2 transition-colors ${isSelected
                                    ? engine.color
                                    : "text-white"
                                    }`}
                                 />
                                 <span className={`text-xs font-medium ${isSelected ? "text-white" : "text-white/60 group-hover:text-white/90"}`}>
                                    {engine.name}
                                 </span>
                              </button>
                           );
                        })}
                     </div>
                     {errors.engine && <p className="text-xs text-red-500 mt-2">{errors.engine.message}</p>}
                  </div>

                  <div className="h-px border-t border-white/10" />

                  {/* Database Name & Password */}
                  <div className="space-y-5">
                     <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">Database Name</label>
                        <input
                           type="text"
                           placeholder="e.g. ecommerce_db"
                           className={`w-full bg-black border ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : 'border-white/10 focus:border-white/30 focus:ring-white/30'} rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 transition-all`}
                           {...register("name")}
                        />
                        {errors.name ? (
                           <p className="text-xs text-red-500 mt-2">{errors.name.message}</p>
                        ) : (
                           <p className="text-xs text-white/40 mt-2">Only letters, numbers, underscores.</p>
                        )}
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">Secure Password</label>
                        <input
                           type="password"
                           placeholder="••••••••••••"
                           className={`w-full bg-black border ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/30' : 'border-white/10 focus:border-white/30 focus:ring-white/30'} rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 transition-all`}
                           {...register("password")}
                        />
                        {errors.password ? (
                           <p className="text-xs text-red-500 mt-2">{errors.password.message}</p>
                        ) : (
                           <p className="text-xs text-white/40 mt-2">Minimum 8 characters.</p>
                        )}
                     </div>
                  </div>

                  <div className="pt-2">
                     <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-white text-black hover:bg-gray-200 font-medium px-6 py-3 rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                     >
                        {isSubmitting ? (
                           <>
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Provisioning...
                           </>
                        ) : (
                           "Create Database"
                        )}
                     </button>
                  </div>
               </form>
            </div>

            {/* List Section */}
            <div className="lg:col-span-3">
               <h2 className="text-xs font-semibold mb-5 tracking-widest text-white/80">YOUR DATABASES</h2>

               {isLoadingDbs ? (
                  <div className="flex items-center justify-center h-40 border border-white/10 rounded-2xl border-dashed">
                     <svg className="animate-spin h-6 w-6 text-white/50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                  </div>
               ) : databases.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 border border-white/10 rounded-2xl border-dashed bg-white/2">
                     <p className="text-white/40 text-sm">No databases provisioned yet.</p>
                  </div>
               ) : (
                  <div className="grid grid-cols-1 gap-4">
                     {databases.map((db) => {
                        const engineConfig = engines.find(e => e.id === db.engine) || engines[0];
                        const Icon = engineConfig.icon;
                        const isCopied = copiedId === db.id;

                        const isVisible = visibleUrls[db.id] || false;

                        return (
                           <div key={db.id} className="p-4 bg-[#0a0a0a] border border-white/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between transition-all hover:border-white/20 gap-4">
                              <div className="flex items-center gap-4">
                                 <div className={`p-3 rounded-lg bg-white/5 border border-white/10 ${engineConfig.color}`}>
                                    <Icon className="text-2xl" />
                                 </div>
                              </div>

                              <div className="flex-1">
                                 <div className="flex gap-2 justify-between">
                                    <div className="flex gap-2">
                                       <h3 className="font-medium text-white">{db.dbName}</h3>
                                       <p className="text-xs text-white/50 capitalize">{db.engine}</p>
                                    </div>

                                    <a
                                       href="https://studio.deploify.cloud"
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       className="text-white/40 hover:text-white transition-colors p-1 shrink-0 ml-1 flex items-center gap-1.5"
                                       title="Open in Studio"
                                    >
                                       <FiExternalLink />
                                       <span className="text-[10px] uppercase font-bold tracking-wider">Studio</span>
                                    </a>

                                 </div>

                                 <div className="flex-1 mt-1 bg-black border border-white/10 rounded-lg p-3 flex items-center justify-between gap-1 overflow-hidden">

                                    <code className="text-xs text-white/60 text-wrap flex-1 font-mono">
                                       {isVisible ? db.connectionUrl : "••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••"}
                                    </code>
                                    <div className="flex items-center gap-1">
                                       <button
                                          onClick={() => setVisibleUrls(prev => ({ ...prev, [db.id]: !prev[db.id] }))}
                                          className="text-white/40 hover:text-white transition-colors p-1 shrink-0"
                                          title={isVisible ? "Hide Connection String" : "Show Connection String"}
                                       >
                                          {isVisible ? <FiEyeOff /> : <FiEye />}
                                       </button>
                                       <button
                                          onClick={() => copyToClipboard(db.id, db.connectionUrl)}
                                          className="text-white/40 hover:text-white transition-colors p-1 shrink-0"
                                          title="Copy Connection String"
                                       >
                                          {isCopied ? <FiCheck className="text-green-500" /> : <FiCopy />}
                                       </button>
                                       <button
                                          onClick={() => handleDelete(db.id, db.dbName)}
                                          className="text-red-400 hover:text-red-300 transition-colors p-1 shrink-0  flex items-center gap-1.5"
                                          title="Delete Database"
                                       >
                                          <FiTrash />
                                       </button>
                                    </div>

                                 </div>

                              </div>

                           </div>
                        );
                     })}
                  </div>
               )}
            </div>
         </div>
         </main>
      </div>
   );
}