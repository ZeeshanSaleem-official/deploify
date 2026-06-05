import Link from "next/link";
import { FiFolder, FiPlus } from "react-icons/fi";
import { Project } from "@/types";
import ProjectCard from "@/components/ProjectCard";
import { getUserAllProjects } from "@/actions/user.actions";

export default async function ProjectsPage() {
    const projects = await getUserAllProjects() || [];

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Projects</h2>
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
                        {projects.map((project: Project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}