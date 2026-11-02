"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FiCheckCircle, FiLoader, FiTerminal, FiXCircle } from "react-icons/fi";

interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  source: string;
}

interface StatusUpdate {
  deploymentId: string;
  status: string;
  message?: string;
  errorMessage?: string;
}

export default function DeploymentStream({ deploymentId }: { deploymentId: string }) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [status, setStatus] = useState<string>("connecting");
  const [statusMsg, setStatusMsg] = useState<string>("Connecting to deployment stream...");
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to bottom when logs change
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/deployments/${deploymentId}/logs`, {
        headers: { "Content-Type": "application/json" },
        credentials: "include"
      });
      const data = await res.json();
      if (res.ok && data.data) {
        // If we got the deployment record, check status
        const dep = data.data[0];
        setStatus(dep.status);
        if (dep.errorMessage) setStatusMsg(dep.errorMessage);
        else if (dep.status === "ready") setStatusMsg("Deployment is live!");
      }
    } catch (e) {
      console.error("Failed to fetch logs fallback", e);
    }
  }, [deploymentId]);

  useEffect(() => {
    // IMPORTANT: Include credentials to send the session cookie
    const eventSource = new EventSource(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/deployments/${deploymentId}/stream`,
      { withCredentials: true }
    );

    eventSource.addEventListener("connected", () => {
      setStatus("queued");
      setStatusMsg("Waiting for build runner...");
    });

    eventSource.addEventListener("status", (e) => {
      const data = JSON.parse(e.data) as StatusUpdate;
      setStatus(data.status);
      if (data.message) setStatusMsg(data.message);
      if (data.errorMessage) setStatusMsg(data.errorMessage);
    });

    eventSource.addEventListener("log", (e) => {
      const data = JSON.parse(e.data) as LogEntry;
      setLogs((prev) => [...prev, data]);
    });

    eventSource.addEventListener("done", () => {
      eventSource.close();
    });

    eventSource.onerror = (err) => {
      console.error("SSE Error:", err);
      // Try to fetch historical logs if SSE fails (might be already done)
      fetchLogs();
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [deploymentId, fetchLogs]);

  const getStatusIcon = () => {
    switch (status) {
      case "ready": return <FiCheckCircle className="text-green-500 text-xl" />;
      case "failed": return <FiXCircle className="text-red-500 text-xl" />;
      default: return <FiLoader className="text-blue-400 text-xl animate-spin" />;
    }
  };

  const getLogColor = (level: string, source: string) => {
    if (level === "error") return "text-red-400";
    if (level === "warn") return "text-yellow-400";
    if (source === "system") return "text-blue-400 font-semibold";
    return "text-gray-300";
  };

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-6 flex items-center gap-4 shadow-lg shadow-black/50">
        <div className="w-12 h-12 rounded-full bg-[#111] border border-white/10 flex items-center justify-center shadow-inner">
          {getStatusIcon()}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white capitalize">{status}</h2>
          <p className="text-sm text-white/60">{statusMsg}</p>
        </div>
      </div>

      {/* Terminal logs */}
      <div className="bg-[#050505] border border-white/10 rounded-xl overflow-hidden shadow-2xl shadow-black/50 flex flex-col h-[600px]">
        <div className="bg-[#111] border-b border-white/10 px-4 py-3 flex items-center gap-3">
          <FiTerminal className="text-white/50" />
          <span className="text-sm font-mono text-white/70">Build Logs</span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed scrollbar-thin scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20">
          {logs.map((log, i) => (
            <div key={i} className="mb-1 flex gap-4 hover:bg-white/5 px-2 py-0.5 rounded transition-colors group">
              <span className="text-white/20 w-24 shrink-0 select-none">
                {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className={`flex-1 wrap-break-words ${getLogColor(log.level, log.source)}`}>
                {log.message}
              </span>
            </div>
          ))}
          {logs.length === 0 && status !== "connecting" && (
            <div className="text-white/30 italic px-2">Waiting for logs...</div>
          )}
          <div ref={logsEndRef} />
        </div>
      </div>
    </div>
  );
}
