import { cookies } from "next/headers";
import ProjectCard from "@/components/ProjectCard";
import Link from "next/link";
import { FiStar } from "react-icons/fi";

async function getProjects() {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) return [];

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `session=${token}`
            },
            cache: "no-store"
        });

        if (!res.ok) return [];
        const data = await res.json();
        return data.data || [];
    } catch {
        return [];
    }
}

export default async function FavoritesPage() {
    const projects = await getProjects();
    const favoriteProjects = projects.filter((p: { isFavorite: boolean }) => p.isFavorite);

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2">Favorites</h1>
                        <p className="text-white/50">Your starred projects for quick access.</p>
                    </div>
                </div>

                {favoriteProjects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/5 rounded-2xl bg-white/2">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
                            <FiStar className="text-2xl text-white/40" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">No favorites yet</h2>
                        <p className="text-white/50 mb-8 max-w-sm text-center">
                            You haven&apos;t added any projects to your favorites. Click the star icon on any project to pin it here.
                        </p>
                        <Link
                            href="/dashboard/projects"
                            className="px-6 py-3 font-semibold bg-white/10 text-white rounded-lg transition-all hover:bg-white/20 flex items-center gap-2"
                        >
                            Browse Projects
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favoriteProjects.map((project: { id: string, name: string, slug: string, gitRepoUrl: string, gitBranch: string, isMonorepo: boolean, isFavorite: boolean, createdAt: string }) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
