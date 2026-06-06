"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from 'next/link';
import { FiArrowLeft, FiGitBranch, FiLoader } from 'react-icons/fi';
import { SiGithub } from 'react-icons/si';
import EnvironmentVariables, { EnvVar } from "@/components/EnvironmentVariables";
import BuildSettings from "@/components/BuildSettings";
import UserDropdown from "@/components/UserDropdown";
import { Service, AnalysisResult, DeploymentLog, User } from "@/types";
import { getRepoDisplayName } from "@/lib/utils";
import { getFrameworkIcon, getFrameworkName } from "@/lib/framework-utils";
import { getUser } from "@/actions/user.actions";

function NewProjectFormInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialUrl = searchParams.get("url") || "";

    const [url] = useState(initialUrl);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState("");
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

    const [projectName, setProjectName] = useState("");
    const [isDeploying, setIsDeploying] = useState(false);
    const [serviceEnvVars, setServiceEnvVars] = useState<Record<number, EnvVar[]>>({});
    const [user, setUser] = useState<User | undefined>(undefined);

    const [activeDeployments, setActiveDeployments] = useState<{ id: string, name: string }[]>([]);
    const [deploymentLogs, setDeploymentLogs] = useState<Record<string, DeploymentLog[]>>({});
    const [completedDeployments, setCompletedDeployments] = useState<Set<string>>(new Set());
    const [projectSlug, setProjectSlug] = useState<string | null>(null);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logs
    useEffect(() => {
        const crr = logsEndRef.current;
        if (crr) { crr.scrollIntoView({ behavior: "smooth" }); }
    }, [deploymentLogs]);

    // Fetch User
    useEffect(() => {
        const fetchUser = async () => {
            const data = await getUser();
            if (data?.user) {
                setUser(data.user);
            }
        };
        fetchUser();
    }, []);

    useEffect(() => {
        if (activeDeployments.length === 0) return;

        const eventSources: EventSource[] = [];

        activeDeployments.forEach((dep) => {
            const eventSource = new EventSource(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/deployments/${dep.id}/stream`, { withCredentials: true });

            eventSource.onmessage = (event) => {
                try {
                    const parsed = JSON.parse(event.data);
                    if (parsed.type === "log") {
                        setDeploymentLogs(prev => ({
                            ...prev,
                            [dep.id]: [...(prev[dep.id] || []), { message: parsed.data.message, level: parsed.data.level, timestamp: parsed.data.timestamp }]
                        }));
                    } else if (parsed.type === "done") {
                        setCompletedDeployments(prev => {
                            const newSet = new Set(prev);
                            newSet.add(dep.id);
                            return newSet;
                        });
                    }
                } catch (e) {
                    console.error("Failed to parse SSE message", e);
                }
            };

            eventSource.onerror = (err) => {
                console.error("SSE Error:", err);
                eventSource.close();
            };

            eventSources.push(eventSource);
        });

        return () => {
            eventSources.forEach(es => es.close());
        };
    }, [activeDeployments]);

    // Check if all deployments are completed
    useEffect(() => {
        if (activeDeployments.length > 0 && completedDeployments.size === activeDeployments.length) {
            setIsDeploying(false);
            setTimeout(() => {
                if (projectSlug) {
                    router.push(`/dashboard/projects/${projectSlug}`);
                } else {
                    router.push(`/dashboard`);
                }
            }, 2000);
        }
    }, [completedDeployments, activeDeployments, router, projectSlug]);

    useEffect(() => {
        if (initialUrl) { handleAnalyze(initialUrl); }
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

            const initialEnvVars: Record<number, EnvVar[]> = {};
            data.data.services.forEach((_: unknown, i: number) => {
                initialEnvVars[i] = [{ key: "", value: "", isSecret: true }];
            });
            setServiceEnvVars(initialEnvVars);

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
                    envVars: Object.entries(serviceEnvVars).flatMap(([indexStr, vars]) => {
                        const index = parseInt(indexStr);
                        const svcName = analysis.services[index]?.name || `${projectName}-service`;
                        return vars
                            .filter((v) => v.key.trim() !== "" && v.value.trim() !== "")
                            .map((v) => ({
                                key: v.key.trim(),
                                value: v.value.trim(),
                                isSecret: v.isSecret !== false,
                                serviceId: "",
                                serviceName: svcName,
                                target: ["production", "preview", "development"],
                            }));
                    }),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to create project");
            }

            if (data.data && data.data.slug) {
                setProjectSlug(data.data.slug);
            }

            if (data.data.services && data.data.services.length > 0) {
                const deps = data.data.services.map((s: { deploymentId: string; name: string }) => ({
                    id: s.deploymentId,
                    name: s.name,
                })).filter((d: { id: string; name: string }) => d.id);

                setActiveDeployments(deps);
            } else {
                router.push(data.data.slug ? `/dashboard/projects/${data.data.slug}` : "/dashboard");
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

    return (
        <div className="min-h-screen bg-[#000000] text-white font-sans selection:bg-white/30">
            {/* Top Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#000000]">
                <Link href="/dashboard" className="flex items-center text-[13px] text-[#A1A1A1] hover:text-white transition-colors">
                    <FiArrowLeft className="mr-2 w-4 h-4" /> Back
                </Link>
                <span className="font-semibold text-[14px]">New Project</span>
                <UserDropdown user={user} />
            </header>

            {/* Main Content */}
            <main className={`${(analysis && analysis.isMonorepo) || activeDeployments.length > 1 ? 'max-w-[1200px]' : 'max-w-[760px]'} mx-auto pt-14 pb-24 px-6 transition-all duration-300`}>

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
                        <div className={`${analysis.isMonorepo ? 'flex overflow-x-auto gap-6 pb-4 snap-x scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent' : ''}`}>
                            {analysis.services.map((svc, i) => (
                                <div key={i} className={`${analysis.isMonorepo ? 'w-[calc(100vw-48px)] md:w-[calc(50%-12px)] shrink-0 snap-center p-6 border border-white/5 bg-black/40 rounded-xl' : 'mb-6'} space-y-6`}>
                                    {analysis.isMonorepo && (
                                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                            <h4 className="text-[15px] font-semibold text-white">{svc.name || `Service ${i + 1}`}</h4>
                                            <div className="text-[12px] text-[#A1A1A1] bg-white/5 px-2 py-1 rounded">Service {i + 1}</div>
                                        </div>
                                    )}
                                    <div className={`grid grid-cols-1 ${analysis.isMonorepo ? '' : 'md:grid-cols-2'} gap-6`}>
                                        {/* Application Preset */}
                                        <div>
                                            <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Application Preset {analysis.isMonorepo ? `(${svc.name})` : ''}</label>
                                            <div className="w-full flex items-center justify-between px-3 py-2.5 bg-[#000000] border border-white/10 rounded-md text-[14px]">
                                                <div className="flex items-center text-white">
                                                    <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center mr-2.5">
                                                        {getFrameworkIcon(svc.framework, svc.runtime)}
                                                    </div>
                                                    <span>{getFrameworkName(svc.framework, svc.runtime)}</span>
                                                </div>
                                            </div>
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
                                            </div>
                                        </div>
                                    </div>

                                    {/* Build and Output Settings */}
                                    <BuildSettings svc={svc} index={i} updateService={updateService} />

                                    {/* Environment Variables for Monorepos */}
                                    {analysis.isMonorepo && (
                                        <div className="pt-4 border-t border-white/5">
                                            <h4 className="text-[13px] font-medium text-[#A1A1A1] mb-4">Environment Variables for {svc.name || `Service ${i + 1}`}</h4>
                                            <EnvironmentVariables
                                                envVars={serviceEnvVars[i] || [{ key: "", value: "", isSecret: true }]}
                                                setEnvVars={(newVars) => {
                                                    setServiceEnvVars(prev => ({ ...prev, [i]: newVars }));
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Environment Variables for Single Service Repo */}
                        {!analysis.isMonorepo && (
                            <EnvironmentVariables
                                envVars={serviceEnvVars[0] || [{ key: "", value: "", isSecret: true }]}
                                setEnvVars={(newVars) => {
                                    setServiceEnvVars(prev => ({ ...prev, 0: newVars }));
                                }}
                            />
                        )}

                        <button
                            onClick={handleDeploy}
                            disabled={isDeploying}
                            className="w-full py-3 bg-[#EDEDED] text-black text-[15px] font-medium rounded-md hover:bg-white transition-colors shadow-sm disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {isDeploying ? (
                                <>
                                    <FiLoader className="animate-spin" /> 
                                    {activeDeployments.length > 1 ? `Deploying (${completedDeployments.size}/${activeDeployments.length} Completed)...` : "Deploying..."}
                                </>
                            ) : (
                                "Deploy"
                            )}
                        </button>

                        {activeDeployments.length > 0 && (
                            <div className="mt-8">
                                {activeDeployments.length > 1 && (
                                    <div className="mb-6 text-[14px] font-medium text-white/80 flex items-center justify-between bg-[#111111] p-4 rounded-lg border border-white/10 shadow-inner">
                                        <span>Monorepo Deployment Progress</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white">{completedDeployments.size}</span>
                                            <span className="text-white/40">/</span>
                                            <span className="text-white">{activeDeployments.length} Services Completed</span>
                                        </div>
                                    </div>
                                )}
                                <div className={`${activeDeployments.length > 1 ? 'flex overflow-x-auto gap-6 pb-4 snap-x scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent' : 'space-y-6'}`}>
                                {activeDeployments.map((dep) => (
                                    <div key={dep.id} className={`${activeDeployments.length > 1 ? 'w-[calc(100vw-48px)] md:w-[calc(50%-12px)] shrink-0 snap-center flex flex-col' : ''} bg-black rounded-lg border border-white/10 overflow-hidden font-mono text-[13px] shadow-inner`}>
                                        <div className="bg-[#111111] px-4 py-3 border-b border-white/10 text-white/60 flex justify-between items-center">
                                            <span className="font-semibold text-white/80">Logs for {dep.name}</span>
                                            {!completedDeployments.has(dep.id) && <FiLoader className="animate-spin text-blue-400 w-4 h-4" />}
                                        </div>
                                        <div className="p-4 max-h-[350px] overflow-y-auto space-y-1.5 flex flex-col">
                                            {(!deploymentLogs[dep.id] || deploymentLogs[dep.id].length === 0) ? (
                                                <div className="text-white/40 italic flex items-center gap-2">
                                                    <FiLoader className="animate-spin" /> Waiting for engine to start...
                                                </div>
                                            ) : (
                                                deploymentLogs[dep.id].map((log, idx) => (
                                                    <div key={idx} className={`leading-relaxed break-all ${log.level === 'error' ? 'text-red-400' :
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
                                ))}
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