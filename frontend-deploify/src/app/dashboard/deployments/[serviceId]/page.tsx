import { cookies } from "next/headers";
import Link from "next/link";
import { FiActivity, FiCheckCircle, FiClock, FiXCircle, FiBox, FiArrowRight, FiGitBranch, FiExternalLink, FiArrowLeft } from "react-icons/fi";
import { getServerBackendUrl } from "@/config/env";

async function getDeployments() {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) return { data: [] };

    try {
        const res = await fetch(`${getServerBackendUrl()}/api/v1/deployments`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `session=${token}`
            },
            cache: "no-store"
        });

        if (!res.ok) return { data: [] };
        const data = await res.json();
        return data;
    } catch {
        return { data: [] };
    }
}

const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
        case "ready":
        case "finished":
            return <FiCheckCircle className="text-emerald-500 text-xl" />;
        case "failed":
        case "error":
            return <FiXCircle className="text-red-500 text-xl" />;
        case "building":
        case "deploying":
        case "queued":
            return <FiActivity className="text-blue-400 text-xl animate-pulse" />;
        default:
            return <FiClock className="text-white/40 text-xl" />;
    }
};

const StatusBadge = ({ status }: { status: string }) => {
    switch (status) {
        case "ready":
        case "finished":
            return <span className="px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20 capitalize">Ready</span>;
        case "failed":
        case "error":
            return <span className="px-2.5 py-1 text-xs font-medium bg-red-500/10 text-red-400 rounded-md border border-red-500/20 capitalize">Failed</span>;
        case "building":
        case "deploying":
        case "queued":
            return <span className="px-2.5 py-1 text-xs font-medium bg-blue-500/10 text-blue-400 rounded-md border border-blue-500/20 capitalize">{status}</span>;
        default:
            return <span className="px-2.5 py-1 text-xs font-medium bg-white/5 text-white/40 rounded-md border border-white/10 capitalize">{status}</span>;
    }
};

export default async function ServiceDeploymentsPage({ params }: { params: Promise<{ serviceId: string }> }) {
    const { serviceId } = await params;
    const response = await getDeployments();
    const allDeployments = response.data || [];
    
    // Filter by serviceId
    const deployments = allDeployments.filter((d: { serviceId?: string; id: string; serviceName?: string; projectName?: string }) => d.serviceId === serviceId || d.id === serviceId);

    // Get service info from the first deployment if available
    const serviceName = deployments.length > 0 ? deployments[0].serviceName : "Unknown Service";
    const projectName = deployments.length > 0 ? deployments[0].projectName : "Unknown Project";

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/dashboard/deployments" className="text-white/50 hover:text-white transition-colors">
                        <FiArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h2 className="text-3xl text-white font-bold tracking-tight mb-2">Deployments</h2>
                        {deployments.length > 0 ? (
                            <p className="text-white/50">Viewing deployments for {projectName} / {serviceName}</p>
                        ) : (
                            <p className="text-white/50">Service Deployments</p>
                        )}
                    </div>
                </div>

                {deployments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/5 rounded-2xl bg-white/2">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <FiActivity className="text-2xl text-white/40" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">No deployments yet</h2>
                        <p className="text-white/50 mb-8 max-w-sm text-center">
                            This service hasn&apos;t triggered any deployments yet.
                        </p>
                        <Link
                            href="/dashboard/projects"
                            className="px-6 py-3 font-semibold bg-white/10 text-white rounded-lg transition-all hover:bg-white/20 flex items-center gap-2"
                        >
                            View Projects
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {deployments.map((deployment: { id: string, serviceName?: string, projectName?: string, branch: string, status: string, createdAt: string, deploymentNumber: number, deploymentUrl?: string }) => (
                            <div key={deployment.id} className="group flex items-center p-5 border border-white/10 rounded-xl bg-[#050505] hover:bg-[#0a0a0a] hover:border-white/20 transition-all duration-300">
                                <Link
                                    href={`/dashboard/deployments/${deployment.id}`}
                                    className="flex items-center flex-1"
                                >
                                    <div className="mr-5">
                                        <StatusIcon status={deployment.status} />
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="font-bold text-white group-hover:text-blue-400 transition-colors">
                                                {deployment.projectName || "Unknown"} / {deployment.serviceName || "Unknown"}
                                            </h3>
                                            <StatusBadge status={deployment.status} />
                                        </div>

                                        <div className="flex items-center text-xs text-white/40 gap-4">
                                            <div className="flex items-center gap-1.5">
                                                <FiBox /> Deployment #{deployment.deploymentNumber}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <FiGitBranch /> {deployment.branch}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <FiClock /> {new Date(deployment.createdAt).toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                </Link>

                                <div className="flex items-center gap-4 pl-4 border-l border-white/10 ml-4">
                                    {(deployment.status === "ready" || deployment.status === "finished") && deployment.deploymentUrl && (
                                        <a
                                            href={deployment.deploymentUrl.startsWith('http') ? deployment.deploymentUrl : `https://${deployment.deploymentUrl}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="px-4 py-2 text-xs font-semibold bg-white text-black rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <FiExternalLink /> Visit App
                                        </a>
                                    )}
                                    <Link
                                        href={`/dashboard/deployments/${deployment.id}`}
                                        className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                                    >
                                        <FiArrowRight className="text-white/60" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
