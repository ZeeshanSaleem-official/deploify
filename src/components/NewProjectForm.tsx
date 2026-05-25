"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FiBox, FiCommand, FiFolder, FiServer, FiLoader, FiTerminal, FiPlay } from "react-icons/fi";
import { SiNextdotjs, SiVite, SiReact, SiGo, SiPython, SiDocker, SiNodedotjs, SiExpress } from "react-icons/si";

interface Service {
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
    case "nextjs": return <SiNextdotjs className="text-xl" />;
    case "vite": return <SiVite className="text-xl text-[#646CFF]" />;
    case "cra": return <SiReact className="text-xl text-[#61DAFB]" />;
    case "go": return <SiGo className="text-xl text-[#00ADD8]" />;
    case "django":
    case "flask":
    case "fastapi":
    case "python": return <SiPython className="text-xl text-[#3776AB]" />;
    case "docker": return <SiDocker className="text-xl text-[#2496ED]" />;
    case "express": return <SiExpress className="text-xl" />;
    default:
      if (runtime === "node") return <SiNodedotjs className="text-xl text-[#339933]" />;
      if (runtime === "go") return <SiGo className="text-xl text-[#00ADD8]" />;
      return <FiBox className="text-xl" />;
  }
};

export default function NewProjectForm({ initialUrl }: { initialUrl: string }) {
  const router = useRouter();

  const [url, setUrl] = useState(initialUrl);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const [projectName, setProjectName] = useState("");
  const [isDeploying, setIsDeploying] = useState(false);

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
          envVars: [], // Could add env var inputs here
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create project");
      }

      // Redirect to the first service's deployment view
      if (data.data.services && data.data.services.length > 0) {
        const deploymentId = data.data.services[0].deploymentId;
        router.push(`/dashboard/deployments/${deploymentId}`);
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

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl">
        <h2 className="text-sm font-semibold mb-3 tracking-widest text-white/70">REPOSITORY</h2>
        <div className="flex gap-4">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/username/repo"
            className="flex-1 px-4 py-3 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/30"
          />
          <button
            onClick={() => handleAnalyze(url)}
            disabled={isAnalyzing || !url}
            className="px-6 py-2 font-bold bg-white text-black rounded-lg transition-all hover:bg-gray-200 disabled:opacity-50 flex items-center gap-2"
          >
            {isAnalyzing ? <><FiLoader className="animate-spin" /> Analyzing...</> : "Import"}
          </button>
        </div>
        {analysisError && (
          <p className="mt-3 text-red-400 text-sm">{analysisError}</p>
        )}
      </div>

      {isAnalyzing && (
        <div className="flex flex-col items-center justify-center p-12 bg-[#0a0a0a] border border-white/10 rounded-xl space-y-4">
          <div className="w-12 h-12 relative">
            <div className="absolute inset-0 border-4 border-white/10 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
          </div>
          <h3 className="text-lg font-medium text-white">Analyzing Repository Structure</h3>
          <p className="text-sm text-white/50 text-center max-w-md">
            We&apos;re cloning your repository to detect the frameworks, runtimes, and monorepo structure automatically.
          </p>
        </div>
      )}

      {analysis && !isAnalyzing && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

          <div className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl">
            <h2 className="text-sm font-semibold mb-4 tracking-widest text-white/70">PROJECT SETTINGS</h2>
            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-medium text-white/60 mb-1.5">Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-white/60 mb-1.5">Branch</label>
                  <div className="flex items-center px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm text-white/80">
                    <FiFolder className="mr-2 text-white/40" />
                    {analysis.gitBranch}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-white/60 mb-1.5">Structure</label>
                  <div className="flex items-center px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm text-white/80">
                    <FiFolder className="mr-2 text-white/40" />
                    {analysis.isMonorepo ? "Monorepo" : "Standard"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold mb-4 tracking-widest text-white/70">DETECTED SERVICES</h2>

            <div className="space-y-6">
              {analysis.services.map((svc, i) => (
                <div key={i} className="p-6 bg-[#0a0a0a] border border-white/10 rounded-xl">

                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/5">
                    <div className="w-12 h-12 bg-[#111] border border-white/10 rounded-xl flex items-center justify-center shadow-inner">
                      {getFrameworkIcon(svc.framework, svc.runtime)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white capitalize">{svc.name}</h3>
                      <p className="text-sm text-white/50 flex items-center gap-2">
                        <FiFolder className="text-xs" /> {svc.rootDirectory}
                        <span className="w-1 h-1 rounded-full bg-white/30" />
                        <span className="capitalize">{svc.framework || svc.runtime}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-medium text-white/60 mb-1.5 flex items-center gap-1.5">
                          <FiCommand /> Build Command
                        </label>
                        <input
                          type="text"
                          value={svc.buildCommand}
                          onChange={(e) => updateService(i, "buildCommand", e.target.value)}
                          placeholder="e.g. npm run build"
                          className="w-full px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-medium text-white/60 mb-1.5 flex items-center gap-1.5">
                          <FiTerminal /> Install Command
                        </label>
                        <input
                          type="text"
                          value={svc.installCommand}
                          onChange={(e) => updateService(i, "installCommand", e.target.value)}
                          placeholder="e.g. npm install"
                          className="w-full px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {svc.serviceType === "static_site" ? (
                        <div>
                          <label className=" text-xs font-medium text-white/60 mb-1.5 flex items-center gap-1.5">
                            <FiFolder /> Output Directory
                          </label>
                          <input
                            type="text"
                            value={svc.outputDirectory}
                            onChange={(e) => updateService(i, "outputDirectory", e.target.value)}
                            placeholder="e.g. dist or out"
                            className="w-full px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 font-mono"
                          />
                        </div>
                      ) : (
                        <>
                          <div>
                            <label className="text-xs font-medium text-white/60 mb-1.5 flex items-center gap-1.5">
                              <FiPlay /> Start Command
                            </label>
                            <input
                              type="text"
                              value={svc.startCommand}
                              onChange={(e) => updateService(i, "startCommand", e.target.value)}
                              placeholder="e.g. npm start"
                              className="w-full px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-white/60 mb-1.5 flex items-center gap-1.5">
                              <FiServer /> Port
                            </label>
                            <input
                              type="number"
                              value={svc.port}
                              onChange={(e) => updateService(i, "port", parseInt(e.target.value) || 3000)}
                              className="w-full px-3 py-2 bg-[#111] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 font-mono"
                            />
                          </div>
                        </>
                      )}
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-4 pb-12">
            <button
              onClick={handleDeploy}
              disabled={isDeploying}
              className="px-8 py-3 font-bold bg-white text-black rounded-lg transition-all hover:bg-gray-200 shadow-lg shadow-white/10 disabled:opacity-50 flex items-center gap-2 text-lg"
            >
              {isDeploying ? <><FiLoader className="animate-spin" /> Deploying...</> : "Deploy Project"}
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
