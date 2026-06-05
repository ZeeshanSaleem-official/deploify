import ColorfulLogsViewer from "@/components/ColorfulLogsViewer";

interface Params {
    params: Promise<{
        slug: string;
    }>;
}

export default async function ServiceLogsPage({ params }: Params) {
    const { slug } = await params;
    
    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 mx-auto w-full max-w-7xl h-full flex flex-col">
                <ColorfulLogsViewer serviceId={slug} />
            </main>
        </div>
    );
}
