import { cookies } from "next/headers";
import Link from "next/link";
import { FiArrowLeft, FiSettings } from "react-icons/fi";
import ServiceDeploymentCard, { Service } from "@/components/ServiceDeploymentCard";
import { getServerBackendUrl } from "@/config/env";

async function getProjectWithServices(projectSlug: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;

    if (!token) return null;

    try {
        const res = await fetch(`${getServerBackendUrl()}/api/v1/projects/${projectSlug}`, {
            headers: {
                "Content-Type": "application/json",
                "Cookie": `session=${token}`
            },
            cache: "no-store"
        });

        if (!res.ok) return null;
        const data = await res.json();
        return data.data; // { id, name, slug, services: [] }
    } catch {
        return null;
    }
}

export default async function ProjectServicesPage({ params }: { params: Promise<{ projectSlug: string }> }) {
    const { projectSlug } = await params;
    const project = await getProjectWithServices(projectSlug);

    if (!project) {
        return <div className="p-10 text-white">Project not found</div>;
    }

    return (
        <div className="flex min-h-screen bg-black text-white">
            <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
                <div className="mb-8">
                    <Link href="/dashboard/projects" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm mb-4">
                        <FiArrowLeft /> Back to Projects
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight mb-1">{project.name}</h1>
                            <p className="text-white/50 text-sm">{project.slug} • {project.gitRepoUrl}</p>
                        </div>
                        <Link 
                            href={`/dashboard/projects/${project.slug}/settings`}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
                        >
                            <FiSettings /> Settings
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col gap-8">
                    {project.services && project.services.length > 0 ? (
                        project.services.map((service: Service) => (
                            <ServiceDeploymentCard key={service.id} service={service} project={project} />
                        ))
                    ) : (
                        <div className="py-12 text-center border border-white/10 rounded-xl bg-[#0a0a0a] text-white/50">
                            No services found for this project.
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}