import DashbaordHeader from "@/components/DashbaordHeader";
import { cookies } from "next/headers";
import Link from "next/link";
import { FiFolder, FiGithub, FiGitBranch, FiClock, FiPlus } from "react-icons/fi";

async function getProjects() {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) return { data: [] };

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `session=${token}`
            },
            cache: "no-store"
        });

        if (!res.ok) return { data: [] };
        const data = await res.json();
        return data; // { data: [ProjectResponse...] }
    } catch {
        return { data: [] };
    }
}

export default async function ProjectsPage() {
    const response = await getProjects();
    const projects = response.data || [];

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <DashbaordHeader />

            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2">Projects</h1>
                        <p className="text-white/50">Manage your deployed applications and services.</p>
                    </div>

                    <Link
                        href="/dashboard"
                        className="px-5 py-2.5 font-bold bg-white text-black rounded-lg transition-all hover:bg-gray-200 shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center gap-2"
                    >
                        <FiPlus /> New Project
                    </Link>
                </div>

                {projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/5 rounded-2xl bg-white/2">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <FiFolder className="text-2xl text-white/40" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">No projects yet</h2>
                        <p className="text-white/50 mb-8 max-w-sm text-center">
                            You haven&apos;t deployed any projects yet. Connect a repository to get started.
                        </p>
                        <Link
                            href="/dashboard"
                            className="px-6 py-3 font-semibold bg-white/10 text-white rounded-lg transition-all hover:bg-white/20 flex items-center gap-2"
                        >
                            Deploy your first project
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project: { id: string, name: string, description?: string, isMonorepo: boolean, gitRepoUrl: string, gitBranch: string, createdAt: string }) => (
                            <Link
                                href={`/dashboard/projects/${project.id}`}
                                key={project.id}
                                className="group relative block p-6 border border-white/10 rounded-2xl bg-[#050505] hover:bg-[#0a0a0a] hover:border-white/20 transition-all duration-300"
                            >
                                <div className="absolute inset-0 bg-linear-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />

                                <div className="flex justify-between items-start mb-4 relative z-10">
                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                                        <FiFolder className="text-xl text-white/80" />
                                    </div>
                                    {project.isMonorepo && (
                                        <span className="px-2.5 py-1 text-xs font-medium bg-blue-500/10 text-blue-400 rounded-md border border-blue-500/20">
                                            Monorepo
                                        </span>
                                    )}
                                </div>

                                <div className="relative z-10">
                                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                                        {project.name}
                                    </h3>
                                    <p className="text-sm text-white/40 line-clamp-2 mb-6 h-10">
                                        {project.description || "No description provided."}
                                    </p>
                                </div>

                                <div className="space-y-3 relative z-10 border-t border-white/5 pt-4">
                                    <div className="flex items-center text-xs text-white/50 gap-2">
                                        <FiGithub className="text-white/70" />
                                        <span className="truncate">{project.gitRepoUrl.replace("https://github.com/", "")}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-white/50">
                                        <div className="flex items-center gap-2">
                                            <FiGitBranch className="text-white/70" />
                                            <span>{project.gitBranch}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <FiClock className="text-white/40" />
                                            <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}