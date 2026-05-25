export default function Loading() {
    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <div className="w-full">

                {/* Header Skeleton */}
                <header className="mb-6 pt-5 pb-3 px-6 border-b border-white/10 flex justify-between items-center">
                    <div className="h-5 w-40 bg-[#1a1a1a] rounded animate-pulse"></div>
                    <div className="h-8 w-24 bg-[#1a1a1a] rounded-full animate-pulse"></div>
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-[#1a1a1a] animate-pulse"></div>
                        <div className="w-8 h-8 rounded-full bg-[#1a1a1a] animate-pulse"></div>
                    </div>
                </header>

                <main>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-3xl font-bold tracking-tight">Let&apos;s build something new</h2>
                    </div>
                    {/* Top Search Area Skeleton */}
                    <div className="mb-8 flex items-center gap-4">
                        <div className="h-10 flex-1 bg-[#111111] border border-white/5 rounded-md animate-pulse"></div>
                        <div className="h-10 w-24 bg-[#111111] border border-white/5 rounded-md animate-pulse hidden sm:block"></div>
                        <div className="h-10 w-24 bg-[#111111] border border-white/5 rounded-md animate-pulse hidden sm:block"></div>
                    </div>

                    {/* Content Section Skeleton */}
                    <div className="flex flex-col xl:flex-row gap-10">
                        {/* Left Side (Import Repo skeleton) */}
                        <div className="flex-1 xl:w-3/5">
                            <div className="h-8 w-64 bg-[#1a1a1a] rounded animate-pulse mb-8"></div>

                            <div className="flex flex-col md:flex-row gap-4 mb-6">
                                <div className="h-10 w-full md:w-64 bg-[#111111] border border-white/5 rounded-lg animate-pulse"></div>
                                <div className="h-10 flex-1 bg-[#111111] border border-white/5 rounded-lg animate-pulse"></div>
                            </div>

                            <div className="border border-white/5 rounded-xl overflow-hidden bg-[#0a0a0a]">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-center justify-between p-4 border-b border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-[#1a1a1a] animate-pulse"></div>
                                            <div className="space-y-2">
                                                <div className="h-4 w-32 bg-[#1a1a1a] rounded animate-pulse"></div>
                                                <div className="h-3 w-20 bg-[#1a1a1a] rounded animate-pulse"></div>
                                            </div>
                                        </div>
                                        <div className="h-8 w-20 bg-[#1a1a1a] rounded-md animate-pulse"></div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Side (Projects skeleton matching the image closely) */}
                        <div className="flex-1 xl:w-2/5 mt-10 xl:mt-0">
                            <div className="h-6 w-24 bg-[#1a1a1a] rounded animate-pulse mb-5"></div>

                            <div className="space-y-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="border border-white/5 rounded-xl p-5 bg-[#0a0a0a]">
                                        {/* Top part */}
                                        <div className="flex items-start justify-between mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-[#1a1a1a] animate-pulse"></div>
                                                <div className="space-y-2">
                                                    <div className="h-4 w-32 bg-[#1a1a1a] rounded animate-pulse"></div>
                                                    <div className="h-3 w-40 bg-[#1a1a1a] rounded animate-pulse"></div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <div className="w-8 h-8 rounded-full bg-[#1a1a1a] animate-pulse"></div>
                                            </div>
                                        </div>

                                        {/* List items */}
                                        <div className="space-y-4 mt-8">
                                            {[1, 2, 3].map((j) => (
                                                <div key={j} className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-[#1a1a1a] animate-pulse"></div>
                                                    <div className="h-3 w-full bg-[#1a1a1a] rounded animate-pulse"></div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
