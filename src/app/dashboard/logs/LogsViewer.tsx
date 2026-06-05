"use client";

import { useState, useEffect, useRef } from "react";
import { Project, Service } from "@/types";
import { FiTerminal, FiLoader } from "react-icons/fi";
import { env } from "@/config/env";

interface LogsViewerProps {
    projects: Project[];
}

export default function LogsViewer({ projects }: LogsViewerProps) {
    const [selectedProjectId, setSelectedProjectId] = useState<string>("");
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [projectDetails, setProjectDetails] = useState<Project | null>(null);
    const [isLoadingProject, setIsLoadingProject] = useState(false);
    
    const [logs, setLogs] = useState<string[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    
    const logsEndRef = useRef<HTMLDivElement>(null);
    const eventSourceRef = useRef<EventSource | null>(null);

    // Scroll to bottom when logs update
    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [logs]);

    // Fetch project details when a project is selected
    useEffect(() => {
        if (!selectedProjectId) {
            setProjectDetails(null);
            setSelectedService(null);
            return;
        }

        const fetchProject = async () => {
            setIsLoadingProject(true);
            try {
                const res = await fetch(`${env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${selectedProjectId}`, {
                    credentials: "include",
                });
                if (res.ok) {
                    const data = await res.json();
                    setProjectDetails(data.data);
                    if (data.data && data.data.services && data.data.services.length > 0) {
                        setSelectedService(data.data.services[0]);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch project details:", err);
            } finally {
                setIsLoadingProject(false);
            }
        };

        fetchProject();
    }, [selectedProjectId]);

    // Manage EventSource lifecycle
    useEffect(() => {
        // Cleanup function
        const cleanup = () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
                eventSourceRef.current = null;
            }
        };

        if (!selectedService) {
            cleanup();
            setIsStreaming(false);
            setLogs([]);
            return;
        }

        cleanup();
        setLogs([]);
        setIsStreaming(true);

        const url = `${env.NEXT_PUBLIC_BACKEND_URL}/api/v1/deployments/services/${selectedService.id}/logs/stream`;
        eventSourceRef.current = new EventSource(url, { withCredentials: true });

        eventSourceRef.current.onmessage = (event) => {
            if (event.data === "--- LOG STREAM ENDED ---") {
                setIsStreaming(false);
                cleanup();
                return;
            }
            setLogs(prev => [...prev, event.data]);
        };

        eventSourceRef.current.onerror = (err) => {
            console.error("EventSource failed:", err);
            setIsStreaming(false);
            cleanup();
        };

        return cleanup;

    }, [selectedService]);

    if (projects.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/5 rounded-2xl bg-white/2">
                <FiTerminal className="text-2xl text-white/40 mb-4" />
                <p className="text-white/50 text-sm">No projects available.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-white/70 mb-2">Select Project</label>
                    <select 
                        className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-white/30"
                        value={selectedProjectId}
                        onChange={(e) => setSelectedProjectId(e.target.value)}
                    >
                        <option value="" disabled>Select a project</option>
                        {projects.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>

                {isLoadingProject && (
                    <div className="flex-1 flex items-end pb-2">
                        <FiLoader className="text-white/50 animate-spin" />
                    </div>
                )}

                {projectDetails && (projectDetails.isMonorepo || projectDetails.services?.length > 1) && !isLoadingProject && (
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-white/70 mb-2">Select Service</label>
                        <select 
                            className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-white/30"
                            value={selectedService?.id || ""}
                            onChange={(e) => {
                                const s = projectDetails.services.find(s => s.id === e.target.value);
                                setSelectedService(s || null);
                            }}
                        >
                            {projectDetails.services.map((s: Service) => (
                                <option key={s.id} value={s.id}>{s.name} ({s.serviceType})</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="bg-[#050505] border border-white/10 rounded-xl overflow-hidden h-[600px] flex flex-col relative shadow-xl">
                <div className="bg-[#0a0a0a] border-b border-white/10 px-4 py-3 flex justify-between items-center z-10">
                    <div className="flex items-center gap-3">
                        <FiTerminal className="text-white/60 text-lg" />
                        <span className="text-sm font-mono text-white/80">
                            {selectedService ? `deploify-svc-${selectedService.id}` : "Select a service"}
                        </span>
                    </div>
                    {isStreaming && (
                        <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-[11px] text-emerald-500 font-bold uppercase tracking-wider">Live</span>
                        </div>
                    )}
                </div>
                
                <div className="flex-1 p-5 overflow-y-auto font-mono text-[13px] leading-relaxed">
                    {!selectedService ? (
                        <div className="h-full flex items-center justify-center text-white/40">
                            Please select a project to view logs.
                        </div>
                    ) : logs.length === 0 && !isStreaming ? (
                        <div className="h-full flex items-center justify-center text-white/40">
                            No logs found or container is not running.
                        </div>
                    ) : logs.length === 0 && isStreaming ? (
                        <div className="h-full flex items-center justify-center text-white/40 gap-2">
                            <FiLoader className="animate-spin" /> Waiting for logs...
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {logs.map((log, i) => (
                                <div key={i} className="text-gray-300 break-all whitespace-pre-wrap hover:bg-white/5 px-2 -mx-2 rounded transition-colors">{log}</div>
                            ))}
                            <div ref={logsEndRef} className="h-4" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
