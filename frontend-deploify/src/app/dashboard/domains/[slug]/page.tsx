import { getUserAllProjects } from "@/actions/user.actions";
import DomainManager from "@/components/DomainManager";
import { Project, Service } from "@/types";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export default async function ServiceDomainsPage({ params }: { params: Promise<{ slug: string }> }) {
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
                        <Link href="/dashboard/domains" className="text-white/50 hover:text-white transition-colors">
                            <FiArrowLeft className="w-5 h-5" />
                        </Link>
                        <h2 className="text-3xl font-bold tracking-tight">Service Not Found</h2>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-[1000px] mx-auto w-full">
                <div className="flex items-center gap-4 mb-10">
                    <Link href="/dashboard/domains" className="text-white/50 hover:text-white transition-colors">
                        <FiArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Domains</h2>
                        <p className="text-white/50">Manage custom domains and DNS records for {targetService.name}</p>
                    </div>
                </div>

                <div className="flex flex-col gap-10">
                    <DomainManager 
                        serviceId={targetService.id}
                        serviceName={targetService.name}
                        defaultSubdomain={targetService.defaultSubdomain}
                    />
                </div>
            </main>
        </div>
    );
}
