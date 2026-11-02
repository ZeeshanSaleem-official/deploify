"use client";

import { useState, useEffect, useRef } from "react";
import { FiTerminal, FiLoader, FiArrowLeft, FiPlay, FiPause, FiDownload, FiTrash2 } from "react-icons/fi";
import { env } from "@/config/env";
import Link from "next/link";

interface ColorfulLogsViewerProps {
    serviceId: string;
}

interface LogEntry {
    id: string;
    text: string;
    level: string;
    timestamp: string;
}

export default function ColorfulLogsViewer({ serviceId }: ColorfulLogsViewerProps) {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [isAutoScrollPaused, setIsAutoScrollPaused] = useState(false);
    
    const logsEndRef = useRef<HTMLDivElement>(null);
    const eventSourceRef = useRef<EventSource | null>(null);

    // Auto-scroll
    useEffect(() => {
        if (!isAutoScrollPaused && logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [logs, isAutoScrollPaused]);

    useEffect(() => {
        const url = `${env.NEXT_PUBLIC_BACKEND_URL}/api/v1/deployments/services/${serviceId}/logs/stream`;
        eventSourceRef.current = new EventSource(url, { withCredentials: true });

        setIsStreaming(true);

        eventSourceRef.current.onmessage = (event) => {
            if (event.data === "--- LOG STREAM ENDED ---") {
                setIsStreaming(false);
                eventSourceRef.current?.close();
                return;
            }
            
            // Parse log level heuristically for professional coloring
            let level = "info";
            const lowerData = event.data.toLowerCase();
            if (lowerData.includes("error") || lowerData.includes("fail") || lowerData.includes("err:")) {
                level = "error";
            } else if (lowerData.includes("warn")) {
                level = "warn";
            } else if (lowerData.includes("debug")) {
                level = "debug";
            }

            setLogs(prev => {
                return [...prev, { 
                    id: Math.random().toString(36).substr(2, 9), 
                    text: event.data, 
                    level,
                    timestamp: new Date().toLocaleTimeString([], { hour12: false })
                }];
            });
        };

        eventSourceRef.current.onerror = (err) => {
            console.error("EventSource failed:", err);
            setIsStreaming(false);
            eventSourceRef.current?.close();
        };

        return () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }
        };
    }, [serviceId]);

    const clearLogs = () => setLogs([]);

    const downloadLogs = () => {
        const text = logs.map(l => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.text}`).join('\n');
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `deploify-svc-${serviceId}-logs-${new Date().toISOString()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <Link href="/dashboard/logs" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm font-medium">
                    <FiArrowLeft /> Back to Projects
                </Link>
                
                <div className="flex items-center gap-3">
                    <button onClick={() => setIsAutoScrollPaused(!isAutoScrollPaused)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${isAutoScrollPaused ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-[#0a0a0a] border-white/10 text-white/70 hover:text-white hover:bg-white/5'}`}>
                        {isAutoScrollPaused ? <FiPlay /> : <FiPause />} {isAutoScrollPaused ? "Resume Auto-scroll" : "Pause Auto-scroll"}
                    </button>
                    <button onClick={clearLogs} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white/70 hover:text-white hover:bg-white/5 transition-colors text-xs font-medium">
                        <FiTrash2 /> Clear
                    </button>
                    <button onClick={downloadLogs} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0a0a0a] border border-white/10 text-white/70 hover:text-white hover:bg-white/5 transition-colors text-xs font-medium">
                        <FiDownload /> Export
                    </button>
                </div>
            </div>

            <div className="bg-[#050505] border border-white/10 rounded-xl overflow-hidden flex-1 flex flex-col relative shadow-xl min-h-[600px]">
                <div className="bg-[#0a0a0a] border-b border-white/10 px-4 py-3 flex justify-between items-center z-10">
                    <div className="flex items-center gap-3">
                        <FiTerminal className="text-white/60 text-lg" />
                        <span className="text-sm font-mono text-white/80">
                            deploify-svc-{serviceId}
                        </span>
                    </div>
                    {isStreaming ? (
                        <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-[11px] text-emerald-500 font-bold uppercase tracking-wider">Live</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                            <span className="text-[11px] text-white/50 font-bold uppercase tracking-wider">Disconnected</span>
                        </div>
                    )}
                </div>
                
                <div className="flex-1 p-5 overflow-y-auto font-mono text-[13px] leading-relaxed bg-[#030303]">
                    {logs.length === 0 && !isStreaming ? (
                        <div className="h-full flex items-center justify-center text-white/40">
                            No logs found or container is not running.
                        </div>
                    ) : logs.length === 0 && isStreaming ? (
                        <div className="h-full flex items-center justify-center text-white/40 gap-2">
                            <FiLoader className="animate-spin" /> Waiting for logs...
                        </div>
                    ) : (
                        <div className="space-y-1 pb-4">
                            {logs.map((log) => {
                                let textColor = "text-gray-300";
                                let bgHighlight = "hover:bg-white/5";
                                
                                if (log.level === "error") {
                                    textColor = "text-red-400";
                                    bgHighlight = "bg-red-500/5 hover:bg-red-500/10";
                                } else if (log.level === "warn") {
                                    textColor = "text-yellow-400";
                                    bgHighlight = "bg-yellow-500/5 hover:bg-yellow-500/10";
                                } else if (log.level === "debug") {
                                    textColor = "text-gray-500";
                                } else {
                                    textColor = "text-cyan-300";
                                }

                                return (
                                    <div key={log.id} className={`break-all whitespace-pre-wrap px-3 py-1 -mx-3 rounded transition-colors ${textColor} ${bgHighlight} border-l-2 ${log.level === 'error' ? 'border-red-500' : log.level === 'warn' ? 'border-yellow-500' : 'border-transparent'}`}>
                                        <span className="opacity-40 mr-3 text-[11px] select-none">{log.timestamp}</span>
                                        {log.text}
                                    </div>
                                );
                            })}
                            <div ref={logsEndRef} className="h-4" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
