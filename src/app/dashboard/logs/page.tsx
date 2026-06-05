import { getUserAllProjects } from "@/actions/user.actions";
import LogsViewer from "./LogsViewer";

export default async function LogsPage() {
    const projects = await getUserAllProjects() || [];

    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Logs</h2>
                        <p className="text-white/50">View real-time application and deployment logs.</p>
                    </div>
                </div>
                
                <LogsViewer projects={projects} />
            </main>
        </div>
    );
}