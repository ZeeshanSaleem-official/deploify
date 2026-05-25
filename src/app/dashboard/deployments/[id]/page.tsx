import DashbaordHeader from "@/components/DashbaordHeader";
import DeploymentStream from "@/components/DeploymentStream";

export default async function DeploymentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return (
    <div className="flex-1 flex flex-col h-screen overflow-y-auto">
      <DashbaordHeader />

      <main className="text-white px-6 py-8 max-w-5xl mx-auto w-full">
        <h1 className="text-2xl font-bold tracking-tight mb-6 flex items-center gap-3">
          Deployment Overview
        </h1>

        <DeploymentStream deploymentId={resolvedParams.id} />
      </main>
    </div>
  );
}
