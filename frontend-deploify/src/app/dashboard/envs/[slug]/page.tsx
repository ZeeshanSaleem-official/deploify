import { getUserAllProjects } from "@/actions/user.actions";
import { getProjectEnvVars } from "@/actions/project.actions";
import EnvManager from "@/components/EnvManager";
import { EnvVar, Project, Service } from "@/types";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export default async function ServiceEnvsPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug: serviceSlug } = await params;
    const projects = await getUserAllProjects() || [];
    
    // Find the project and service
    let targetProject: Project | null = null;
    let targetService: Service | null = null;
    
    for (const project of projects) {
        const service = project.services?.find(s => s.slug === serviceSlug || s.id === serviceSlug);
        if (service) {
            targetProject = project;
            targetService = service;
            break;
        }
    }

    if (!targetProject || !targetService) {
        return (
            <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
                <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                    <div className="flex items-center gap-4 mb-8">
                        <Link href="/dashboard/envs" className="text-white/50 hover:text-white transition-colors">
                            <FiArrowLeft />
                        </Link>
                        <h2 className="text-3xl font-bold tracking-tight">Service Not Found</h2>
                    </div>
                </main>
            </div>
        );
    }

    // Fetch envs for this project
    const envRes = await getProjectEnvVars(targetProject.id);
    const allEnvs: EnvVar[] = envRes.success ? envRes.envVars : [];
    
    // Filter for this service and project-wide
    const serviceEnvs = allEnvs.filter(e => e.serviceId === targetService?.id);

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/dashboard/envs" className="text-white/50 hover:text-white transition-colors">
                        <FiArrowLeft />
                    </Link>
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Environment Variables</h2>
                        <p className="text-white/50">Manage secrets specifically for {targetService.name}</p>
                    </div>
                </div>

                <div className="flex flex-col gap-10">
                    {serviceEnvs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/10 rounded-xl bg-[#0a0a0a]">
                            <p className="text-white/50 text-sm">No environment variables found for this service.</p>
                        </div>
                    ) : (
                        <EnvManager 
                            projectId={targetProject.id}
                            serviceId={targetService.id}
                            projectName={targetProject.name}
                            serviceName={targetService.name}
                            envVars={serviceEnvs}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}
