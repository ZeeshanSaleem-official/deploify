"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from 'next/link';
import { FiArrowLeft, FiSettings, FiChevronDown, FiInfo, FiGitBranch, FiLoader } from 'react-icons/fi';
import { SiGithub, SiNextdotjs, SiVite, SiReact, SiGo, SiPython, SiDocker, SiNodedotjs, SiExpress } from 'react-icons/si';
import EnvironmentVariables, { EnvVar } from "@/components/EnvironmentVariables";
import BuildSettings from "@/components/BuildSettings";
import UserDropdown from "@/components/UserDropdown";

export interface Service {
    name: string;
    rootDirectory: string;
    serviceType: string;
    framework: string;
    runtime: string;
    runtimeVersion: string;
    installCommand: string;
    buildCommand: string;
    startCommand: string;
    outputDirectory: string;
    port: number;
}

interface AnalysisResult {
    repoName: string;
    gitBranch: string;
    isMonorepo: boolean;
    services: Service[];
    cloneDir: string;
}

const getFrameworkIcon = (framework: string, runtime: string) => {
    switch (framework) {
        case "nextjs": return <SiNextdotjs className="w-3.5 h-3.5 text-black" />;
        case "vite": return <SiVite className="w-3.5 h-3.5 text-[#646CFF]" />;
        case "cra": return <SiReact className="w-3.5 h-3.5 text-[#61DAFB]" />;
        case "go": return <SiGo className="w-3.5 h-3.5 text-[#00ADD8]" />;
        case "django":
        case "flask":
        case "fastapi":
        case "python": return <SiPython className="w-3.5 h-3.5 text-[#3776AB]" />;
        case "docker": return <SiDocker className="w-3.5 h-3.5 text-[#2496ED]" />;
        case "express": return <SiExpress className="w-3.5 h-3.5 text-black" />;
        default:
            if (runtime === "node") return <SiNodedotjs className="w-3.5 h-3.5 text-[#339933]" />;
            if (runtime === "go") return <SiGo className="w-3.5 h-3.5 text-[#00ADD8]" />;
            return <div className="w-3.5 h-3.5 bg-gray-500 rounded-sm" />;
    }
};

const getFrameworkName = (framework: string, runtime: string) => {
    if (framework) return framework.charAt(0).toUpperCase() + framework.slice(1);
    if (runtime) return runtime.charAt(0).toUpperCase() + runtime.slice(1);
    return "Unknown";
};

function NewProjectFormInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialUrl = searchParams.get("url") || "";

    const [url, setUrl] = useState(initialUrl);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState("");
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

    const [projectName, setProjectName] = useState("");
    const [isDeploying, setIsDeploying] = useState(false);
    const [envVars, setEnvVars] = useState<EnvVar[]>([{ key: "", value: "", isSecret: true }]);

    const [activeDeploymentId, setActiveDeploymentId] = useState<string | null>(null);
    const [deploymentLogs, setDeploymentLogs] = useState<{message: string, level: string, timestamp?: string}[]>([]);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logs
    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [deploymentLogs]);

    useEffect(() => {
        if (!activeDeploymentId) return;

        const eventSource = new EventSource(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/deployments/${activeDeploymentId}/stream`, { withCredentials: true });

        eventSource.onmessage = (event) => {
            try {
                const parsed = JSON.parse(event.data);
                if (parsed.type === "log") {
                    setDeploymentLogs(prev => [...prev, { message: parsed.data.message, level: parsed.data.level, timestamp: parsed.data.timestamp }]);
                } else if (parsed.type === "done") {
                    setIsDeploying(false);
                    setTimeout(() => {
                        router.push(`/dashboard/deployments/${activeDeploymentId}`);
                    }, 2000);
                }
            } catch (e) {
                console.error("Failed to parse SSE message", e);
            }
        };

        eventSource.onerror = (err) => {
            console.error("SSE Error:", err);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, [activeDeploymentId, router]);

    useEffect(() => {
        if (initialUrl) {
            handleAnalyze(initialUrl);
        }
    }, [initialUrl]);

    const handleAnalyze = async (repoUrl: string) => {
        if (!repoUrl) return;

        setIsAnalyzing(true);
        setAnalysisError("");
        setAnalysis(null);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/analyze`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ gitRepoUrl: repoUrl }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to analyze repository");
            }

            setAnalysis(data.data);
            setProjectName(data.data.repoName);

        } catch (err) {
            if (err instanceof Error) {
                setAnalysisError(err.message);
            } else {
                setAnalysisError("An unknown error occurred");
            }
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleDeploy = async () => {
        if (!analysis) return;

        setIsDeploying(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    name: projectName,
                    gitRepoUrl: url,
                    gitBranch: analysis.gitBranch,
                    isMonorepo: analysis.isMonorepo,
                    cloneDir: analysis.cloneDir,
                    services: analysis.services.map(s => ({
                        name: s.name || `${projectName}-service`,
                        rootDirectory: s.rootDirectory,
                        serviceType: s.serviceType,
                        framework: s.framework,
                        runtime: s.runtime,
                        runtimeVersion: s.runtimeVersion,
                        installCommand: s.installCommand,
                        buildCommand: s.buildCommand,
                        startCommand: s.startCommand,
                        outputDirectory: s.outputDirectory,
                        port: Number(s.port) || 3000,
                    })),
                    envVars: envVars
                        .filter((v) => v.key.trim() !== "" && v.value.trim() !== "")
                        .map((v) => ({
                            key: v.key.trim(),
                            value: v.value.trim(),
                            isSecret: v.isSecret !== false,
                            serviceId: "",
                            target: ["production", "preview", "development"],
                        })),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to create project");
            }

            if (data.data.services && data.data.services.length > 0) {
                const deploymentId = data.data.services[0].deploymentId;
                setActiveDeploymentId(deploymentId);
                // The useEffect will catch this and start streaming logs
            } else {
                router.push("/dashboard");
            }

        } catch (err) {
            if (err instanceof Error) {
                alert(err.message);
            } else {
                alert("An unknown error occurred");
            }
            setIsDeploying(false);
        }
    };

    const updateService = (index: number, field: keyof Service, value: string | number) => {
        if (!analysis) return;
        const newServices = [...analysis.services];
        newServices[index] = { ...newServices[index], [field]: value };
        setAnalysis({ ...analysis, services: newServices });
    };

    const getRepoDisplayName = (fullUrl: string) => {
        try {
            const urlObj = new URL(fullUrl);
            const pathParts = urlObj.pathname.split('/').filter(Boolean);
            if (pathParts.length >= 2) {
                return `${pathParts[0]}/${pathParts[1].replace('.git', '')}`;
            }
            return fullUrl;
        } catch {
            return fullUrl;
        }
    };

    return (
        <div className="min-h-screen bg-[#000000] text-white font-sans selection:bg-white/30">
            {/* Top Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#000000]">
                <Link href="/dashboard" className="flex items-center text-[13px] text-[#A1A1A1] hover:text-white transition-colors">
                    <FiArrowLeft className="mr-2 w-4 h-4" /> Back
                </Link>
                <span className="font-semibold text-[14px]">New Project</span>
                <UserDropdown />
            </header>

            {/* Main Content */}
            <main className="max-w-[760px] mx-auto pt-14 pb-24 px-6">

                {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center p-12 bg-[#0A0A0A] border border-white/10 rounded-xl space-y-4 shadow-2xl">
                        <div className="w-12 h-12 relative">
                            <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
                        </div>
                        <h3 className="text-lg font-medium text-white">Analyzing Repository Structure</h3>
                        <p className="text-sm text-white/50 text-center max-w-md">
                            We&apos;re cloning your repository to detect the frameworks, runtimes, and monorepo structure automatically.
                        </p>
                    </div>
                ) : analysisError ? (
                    <div className="p-8 bg-[#0A0A0A] border border-red-500/30 rounded-xl shadow-2xl text-center">
                        <h3 className="text-lg font-medium text-red-400 mb-2">Analysis Failed</h3>
                        <p className="text-sm text-white/60 mb-6">{analysisError}</p>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors"
                        >
                            Go Back
                        </button>
                    </div>
                ) : analysis ? (
                    <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-8 mb-8 shadow-2xl">

                        {/* Importing from GitHub block */}
                        <div className="mb-8">
                            <div className="text-[13px] text-[#A1A1A1] mb-2 font-medium">Importing from Git</div>
                            <div className="flex items-center px-4 py-3.5 bg-[#111111] border border-white/5 rounded-lg">
                                <SiGithub className="w-5 h-5 mr-3 text-white" />
                                <span className="text-[14px] font-medium mr-4 truncate">{getRepoDisplayName(url)}</span>
                                <div className="flex items-center text-[13px] text-[#A1A1A1] font-mono bg-[#222222] px-2 py-0.5 rounded border border-white/5">
                                    <FiGitBranch className="mr-1.5 w-3.5 h-3.5" /> {analysis.gitBranch}
                                </div>
                            </div>
                        </div>

                        <div className="w-full h-px bg-white/5 mb-8"></div>

                        <p className="text-[14px] text-[#A1A1A1] mb-6">
                            Choose where you want to create the project and give it a name.
                        </p>

                        {/* Vercel Team & Project Name */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div>
                                <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Project Name</label>
                                <input
                                    type="text"
                                    value={projectName}
                                    onChange={(e) => setProjectName(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-[#000000] border border-white/10 hover:border-white/20 rounded-md text-[14px] text-white focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/40 transition-all"
                                />
                            </div>
                        </div>

                        {/* Iterate over detected services */}
                        {analysis.services.map((svc, i) => (
                            <div key={i} className="mb-6 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Application Preset */}
                                    <div>
                                        <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Application Preset {analysis.isMonorepo ? `(${svc.name})` : ''}</label>
                                        <button className="w-full flex items-center justify-between px-3 py-2.5 bg-[#000000] border border-white/10 hover:border-white/20 rounded-md text-[14px] transition-colors group">
                                            <div className="flex items-center text-white">
                                                <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center mr-2.5">
                                                    {getFrameworkIcon(svc.framework, svc.runtime)}
                                                </div>
                                                <span>{getFrameworkName(svc.framework, svc.runtime)}</span>
                                            </div>
                                            <FiChevronDown className="text-[#A1A1A1] group-hover:text-white transition-colors" />
                                        </button>
                                    </div>

                                    {/* Root Directory */}
                                    <div>
                                        <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Root Directory</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={svc.rootDirectory}
                                                disabled
                                                className="w-full px-3 py-2.5 bg-[#111111] border border-white/10 rounded-md text-[14px] text-[#A1A1A1] cursor-not-allowed focus:outline-none"
                                            />
                                            <button className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#222222] border border-white/5 rounded text-[13px] font-medium hover:bg-[#2A2A2A] transition-colors text-white">
                                                Edit
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Build and Output Settings */}
                                <BuildSettings svc={svc} index={i} updateService={updateService} />
                            </div>
                        ))}

                        <EnvironmentVariables envVars={envVars} setEnvVars={setEnvVars} />

                        <button
                            onClick={handleDeploy}
                            disabled={isDeploying}
                            className="w-full py-3 bg-[#EDEDED] text-black text-[15px] font-medium rounded-md hover:bg-white transition-colors shadow-sm disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {isDeploying ? <><FiLoader className="animate-spin" /> Deploying...</> : "Deploy"}
                        </button>

                        {activeDeploymentId && (
                            <div className="mt-6 bg-black rounded-lg border border-white/10 overflow-hidden font-mono text-[13px] shadow-inner">
                                <div className="bg-[#111111] px-4 py-3 border-b border-white/10 text-white/60 flex justify-between items-center">
                                    <span className="font-semibold text-white/80">Live Build Logs</span>
                                    {isDeploying && <FiLoader className="animate-spin text-blue-400 w-4 h-4" />}
                                </div>
                                <div className="p-4 max-h-[350px] overflow-y-auto space-y-1.5 flex flex-col">
                                    {deploymentLogs.length === 0 ? (
                                        <div className="text-white/40 italic flex items-center gap-2">
                                            <FiLoader className="animate-spin" /> Waiting for engine to start...
                                        </div>
                                    ) : (
                                        deploymentLogs.map((log, idx) => (
                                            <div key={idx} className={`leading-relaxed break-all ${
                                                log.level === 'error' ? 'text-red-400' :
                                                log.level === 'warn' ? 'text-yellow-400' :
                                                'text-white/80'
                                            }`}>
                                                <span className="text-white/30 mr-3 select-none">
                                                    {log.timestamp ? new Date(log.timestamp).toLocaleTimeString([], { hour12: false }) : ''}
                                                </span>
                                                <span className={log.message.includes("✅") || log.message.includes("🚀") ? "text-green-400 font-medium" : ""}>
                                                    {log.message}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                    <div ref={logsEndRef} />
                                </div>
                            </div>
                        )}

                    </div>
                ) : (
                    <div className="p-8 bg-[#0A0A0A] border border-white/10 rounded-xl shadow-2xl text-center">
                        <p className="text-white/60">No URL provided.</p>
                    </div>
                )}
            </main>
        </div>
    );
}

export default function NewProjectPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-black flex justify-center items-center text-white"><FiLoader className="animate-spin text-2xl" /></div>}>
            <NewProjectFormInner />
        </Suspense>
    )
}