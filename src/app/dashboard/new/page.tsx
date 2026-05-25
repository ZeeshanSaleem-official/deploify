import DashbaordHeader from "@/components/DashbaordHeader";
import NewProjectForm from "@/components/NewProjectForm";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const repoUrl = resolvedSearchParams.url || "";

  return (
    <div className="flex-1 flex flex-col h-screen overflow-y-auto">
      <DashbaordHeader />

      <main className="text-white px-6 py-8 max-w-5xl mx-auto w-full">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Configure Project</h1>
        <p className="text-white/60 mb-8">Review the detected configuration and configure your project for deployment.</p>

        <NewProjectForm initialUrl={repoUrl} />
      </main>
    </div>
  );
}
