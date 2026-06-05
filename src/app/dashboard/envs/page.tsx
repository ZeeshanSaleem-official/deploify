export default function EnvsPage() {
    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Environment Variables</h2>
                        <p className="text-white/50">Manage secrets and configuration for your projects.</p>
                    </div>
                </div>
                
                <div className="flex flex-col items-center justify-center py-20 px-4 border border-white/5 rounded-2xl bg-white/2">
                    <p className="text-white/50 text-sm">No environment variables added yet.</p>
                </div>
            </main>
        </div>
    );
}