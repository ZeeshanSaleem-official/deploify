import { getUserAllProjects } from "@/actions/user.actions";
import ProjectSelector from "@/components/ProjectSelector";

export default async function DeploymentsPage() {
    const projects = await getUserAllProjects() || [];

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 mx-auto w-full flex-1 flex flex-col">
                <ProjectSelector projects={projects} basePath="/dashboard/deployments" actionName="Deployments" />
            </main>
        </div>
    );
}