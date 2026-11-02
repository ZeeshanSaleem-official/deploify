"use client";

import { useState } from "react";
import { Project, Service } from "@/types";
import { FiSearch, FiChevronRight, FiChevronDown, FiFolder, FiLoader, FiGrid } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { env } from "@/config/env";
import Link from "next/link";

export default function ProjectSelector({ projects, basePath = "/dashboard/logs", actionName = "Logs" }: { projects: Project[], basePath?: string, actionName?: string }) {
    const [search, setSearch] = useState("");
    const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
    const [projectServices, setProjectServices] = useState<Service[]>([]);
    const [isLoadingServices, setIsLoadingServices] = useState(false);
    const router = useRouter();

    const filteredProjects = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    const handleProjectClick = async (project: Project) => {
        if (!project.isMonorepo) {
            setIsLoadingServices(true);
            try {
                const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${project.id}`, {
                    credentials: "include",
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.data && data.data.services && data.data.services.length > 0) {
                        router.push(`${basePath}/${data.data.services[0].id}`);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch project details:", err);
            } finally {
                setIsLoadingServices(false);
            }
        } else {
            if (expandedProjectId === project.id) {
                setExpandedProjectId(null);
                return;
            }
            setExpandedProjectId(project.id);
            setIsLoadingServices(true);
            try {
                const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${project.id}`, {
                    credentials: "include",
                });
                if (res.ok) {
                    const data = await res.json();
                    setProjectServices(data.data?.services || []);
                }
            } catch (err) {
                console.error("Failed to fetch project details:", err);
            } finally {
                setIsLoadingServices(false);
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] max-w-xl mx-auto w-full">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
                <FiGrid className="text-xl text-white/70" />
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2">Continue to {actionName}</h1>
            <p className="text-white/50 mb-8">Choose a project to continue</p>

            <div className="w-full relative mb-4">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-lg" />
                <input 
                    type="text" 
                    placeholder="Find Project..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
                />
            </div>

            <div className="w-full space-y-1">
                {filteredProjects.map((project) => (
                    <div key={project.id}>
                        <button 
                            onClick={() => handleProjectClick(project)}
                            className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-[#0a0a0a] transition-colors text-left group"
                        >
                            <div className="w-6 flex justify-center">
                                {project.isMonorepo ? (
                                    expandedProjectId === project.id ? (
                                        <FiChevronDown className="text-white/40" />
                                    ) : (
                                        <FiChevronRight className="text-white/40" />
                                    )
                                ) : (
                                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-bold">
                                        {project.name.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <span className="text-[15px] font-medium text-white/90 group-hover:text-white transition-colors">
                                {project.name}
                            </span>
                            {isLoadingServices && expandedProjectId === project.id && project.isMonorepo && (
                                <FiLoader className="ml-auto animate-spin text-white/40" />
                            )}
                        </button>

                        {/* Monorepo Services Expanded View */}
                        {project.isMonorepo && expandedProjectId === project.id && (
                            <div className="pl-12 pr-4 py-2 space-y-1">
                                {projectServices.length === 0 && !isLoadingServices && (
                                    <div className="text-sm text-white/30 py-2">No services found.</div>
                                )}
                                {projectServices.map(service => (
                                    <Link 
                                        key={service.id} 
                                        href={`${basePath}/${service.id}`}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#0a0a0a] transition-colors text-white/70 hover:text-white group"
                                    >
                                        <FiFolder className="text-white/30 group-hover:text-white/60" />
                                        <span className="text-[14px]">{service.name}</span>
                                        <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40">
                                            {service.serviceType}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {filteredProjects.length === 0 && (
                    <div className="text-center py-8 text-white/40 text-sm">
                        No projects found.
                    </div>
                )}
            </div>
        </div>
    );
}
