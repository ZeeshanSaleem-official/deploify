import { getUserAllProjects } from "@/actions/user.actions";
import DomainManager from "@/components/DomainManager";

export default async function DomainsPage() {
    const projects = await getUserAllProjects() || [];

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#000000] text-white">
            <main className="px-8 py-10 max-w-[1000px] mx-auto w-full">
                {/* Header */}
                <div className="mb-10">
                    <h2 className="text-3xl font-bold tracking-tight mb-2">Domains</h2>
                    <p className="text-white/60 text-sm">
                        Manage your custom domains and DNS records for your deployed services.
                    </p>
                </div>

                {projects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/10 rounded-xl bg-[#0a0a0a]">
                        <p className="text-white/50 text-sm">No projects found. Deploy a project to manage domains.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-10">
                        {projects.map(project => (
                            <div key={project.id} className="flex flex-col gap-6">
                                <h3 className="text-2xl font-semibold border-b border-white/10 pb-2">{project.name}</h3>
                                {project.services?.map(service => (
                                    <DomainManager 
                                        key={service.id}
                                        serviceId={service.id}
                                        serviceName={service.name}
                                        defaultSubdomain={service.defaultSubdomain}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}