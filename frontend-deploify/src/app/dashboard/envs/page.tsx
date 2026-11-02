import { getUserAllProjects } from "@/actions/user.actions";
import { getProjectEnvVars } from "@/actions/project.actions";
import EnvManager from "@/components/EnvManager";
import { EnvVar } from "@/types";

export default async function EnvsPage() {
    const projects = await getUserAllProjects() || [];

    // Fetch env vars for all projects
    const envsData = await Promise.all(
        projects.map(p => getProjectEnvVars(p.id))
    );

    // Map project ID to its env vars
    const envsByProject: Record<string, EnvVar[]> = {};
    projects.forEach((p, index) => {
        envsByProject[p.id] = envsData[index].success ? envsData[index].envVars : [];
    });

    const projectsWithEnvs = projects.filter(p => (envsByProject[p.id] || []).length > 0);

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-[#000000] text-white">
            <main className="px-5 py-10 w-full">
                {/* Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold tracking-tight mb-2">Environment Variables</h2>
                    <p className="text-white/60 text-sm">
                        View and manage environment variables for all of your projects here.
                    </p>
                </div>


                {projectsWithEnvs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/10 rounded-xl bg-[#0a0a0a]">
                        <p className="text-white/50 text-sm">No environment variables found across any projects.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-6">
                        {projectsWithEnvs.map(project => {
                            const projectEnvs = envsByProject[project.id] || [];
                            const projectWideEnvs = projectEnvs.filter(e => !e.serviceId);

                            return (
                                <div key={project.id} className="flex flex-col gap-6">
                                    {/* Project-wide Envs */}
                                    {(project.isMonorepo || projectWideEnvs.length > 0) && (
                                        <EnvManager
                                            projectId={project.id}
                                            projectName={project.name}
                                            envVars={projectWideEnvs}
                                        />
                                    )}

                                    {/* Service-specific Envs */}
                                    {project.services?.map(service => {
                                        const serviceEnvs = projectEnvs.filter(e => e.serviceId === service.id);
                                        return (
                                            <EnvManager
                                                key={service.id}
                                                projectId={project.id}
                                                serviceId={service.id}
                                                projectName={project.name}
                                                serviceName={service.name}
                                                envVars={serviceEnvs}
                                            />
                                        );
                                    })}
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}