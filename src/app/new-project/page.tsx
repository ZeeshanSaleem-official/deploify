import Link from 'next/link';
import { FiArrowLeft, FiSettings, FiChevronDown, FiInfo, FiPlus, FiGitBranch } from 'react-icons/fi';
import { SiGithub, SiNextdotjs } from 'react-icons/si';

export default function NewProjectPage() {
    return (
        <div className="min-h-screen bg-[#000000] text-white font-sans selection:bg-white/30">
            {/* Top Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#000000]">
                <div className="flex-1 flex items-center">
                    <Link href="/dashboard" className="flex items-center text-[13px] text-[#A1A1A1] hover:text-white transition-colors">
                        <FiArrowLeft className="mr-2 w-4 h-4" /> Back
                    </Link>
                </div>
                <div className="flex-1 flex justify-center">
                    <span className="font-semibold text-[14px]">New Project</span>
                </div>
                <div className="flex-1 flex justify-end items-center gap-5">
                    <button className="text-[#A1A1A1] hover:text-white transition-colors">
                        <FiSettings className="w-4 h-4" />
                    </button>
                    <div className="w-7 h-7 rounded-full bg-linear-to-br from-green-400 to-green-600 border border-white/10 shadow-sm cursor-pointer hover:ring-2 hover:ring-white/20 transition-all"></div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-[760px] mx-auto pt-14 pb-24 px-6">
                {/* Project Setup Card */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-8 mb-8 shadow-2xl">
                    <h1 className="text-[24px] font-bold tracking-tight mb-8">New Project</h1>

                    {/* Importing from GitHub block */}
                    <div className="mb-8">
                        <div className="text-[13px] text-[#A1A1A1] mb-2 font-medium">Importing from GitHub</div>
                        <div className="flex items-center px-4 py-3.5 bg-[#111111] border border-white/5 rounded-lg">
                            <SiGithub className="w-5 h-5 mr-3 text-white" />
                            <span className="text-[14px] font-medium mr-4">ixismail/nextjs-boilerplate</span>
                            <div className="flex items-center text-[13px] text-[#A1A1A1] font-mono bg-[#222222] px-2 py-0.5 rounded border border-white/5">
                                <FiGitBranch className="mr-1.5 w-3.5 h-3.5" /> main
                            </div>
                        </div>
                    </div>

                    <div className="w-full h-px bg-white/5 mb-8"></div>

                    <p className="text-[14px] text-[#A1A1A1] mb-6">
                        Choose where you want to create the project and give it a name.
                    </p>

                    {/* Vercel Team & Project Name */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Vercel Team</label>
                            <button className="w-full flex items-center justify-between px-3 py-2.5 bg-[#000000] border border-white/10 hover:border-white/20 rounded-md text-[14px] transition-colors group">
                                <div className="flex items-center overflow-hidden">
                                    <div className="w-[18px] h-[18px] rounded-full bg-linear-to-br from-orange-500 to-amber-600 mr-2.5 shrink-0"></div>
                                    <span className="truncate text-white">Muhammad Ismail&apos;s pro...</span>
                                    <span className="ml-2 px-1.5 py-0.5 bg-white/10 rounded-sm text-[11px] font-medium text-white/80 shrink-0">Hobby</span>
                                </div>
                                <FiChevronDown className="text-[#A1A1A1] ml-2 shrink-0 group-hover:text-white transition-colors" />
                            </button>
                        </div>
                        <div>
                            <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Project Name</label>
                            <input
                                type="text"
                                defaultValue="nextjs-boilerplate"
                                className="w-full px-3 py-2.5 bg-[#000000] border border-white/10 hover:border-white/20 rounded-md text-[14px] text-white focus:outline-none focus:border-white/40 focus:ring-1 focus:ring-white/40 transition-all"
                            />
                        </div>
                    </div>

                    {/* Application Preset */}
                    <div className="mb-6">
                        <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Application Preset</label>
                        <button className="w-full flex items-center justify-between px-3 py-2.5 bg-[#000000] border border-white/10 hover:border-white/20 rounded-md text-[14px] transition-colors group">
                            <div className="flex items-center text-white">
                                <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center mr-2.5">
                                    <SiNextdotjs className="w-3.5 h-3.5 text-black" />
                                </div>
                                <span>Next.js</span>
                            </div>
                            <FiChevronDown className="text-[#A1A1A1] group-hover:text-white transition-colors" />
                        </button>
                    </div>

                    {/* Root Directory */}
                    <div className="mb-8">
                        <label className="block text-[13px] text-[#A1A1A1] mb-2 font-medium">Root Directory</label>
                        <div className="relative">
                            <input
                                type="text"
                                defaultValue="./"
                                disabled
                                className="w-full px-3 py-2.5 bg-[#111111] border border-white/10 rounded-md text-[14px] text-[#A1A1A1] cursor-not-allowed focus:outline-none"
                            />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#222222] border border-white/5 rounded text-[13px] font-medium hover:bg-[#2A2A2A] transition-colors text-white">
                                Edit
                            </button>
                        </div>
                    </div>

                    {/* Build and Output Settings */}
                    <div className="border border-white/10 rounded-lg mb-6 overflow-hidden bg-[#000000]">
                        <button className="w-full flex items-center px-4 py-3.5 bg-transparent hover:bg-white/2 transition-colors border-b border-white/10">
                            <FiChevronDown className="text-[#A1A1A1] mr-3 w-4 h-4" />
                            <span className="text-[14px] font-medium text-white">Build and Output Settings</span>
                        </button>
                        <div className="px-5 pb-5 pt-4 bg-transparent space-y-5">

                            {/* Build Command */}
                            <div>
                                <div className="flex items-center mb-2">
                                    <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Build Command</label>
                                    <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                                </div>
                                <div className="relative flex items-center">
                                    <input
                                        type="text"
                                        placeholder="'npm run build' or 'next build'"
                                        disabled
                                        className="w-full px-3 py-2.5 pr-14 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-[#A1A1A1] focus:outline-none opacity-60"
                                    />
                                    <div className="absolute right-3 w-8 h-4.5 bg-[#333333] rounded-full flex items-center px-0.5 opacity-60 cursor-not-allowed">
                                        <div className="w-3.5 h-3.5 bg-[#111111] rounded-full shadow-sm"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Output Directory */}
                            <div>
                                <div className="flex items-center mb-2">
                                    <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Output Directory</label>
                                    <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                                </div>
                                <div className="relative flex items-center">
                                    <input
                                        type="text"
                                        placeholder="Next.js default"
                                        disabled
                                        className="w-full px-3 py-2.5 pr-14 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-[#A1A1A1] focus:outline-none opacity-60"
                                    />
                                    <div className="absolute right-3 w-8 h-4.5 bg-[#333333] rounded-full flex items-center px-0.5 opacity-60 cursor-not-allowed">
                                        <div className="w-3.5 h-3.5 bg-[#111111] rounded-full shadow-sm"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Install Command */}
                            <div>
                                <div className="flex items-center mb-2">
                                    <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Install Command</label>
                                    <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                                </div>
                                <div className="relative flex items-center">
                                    <input
                                        type="text"
                                        placeholder="'yarn install', 'pnpm install', 'npm install', or 'bun install'"
                                        disabled
                                        className="w-full px-3 py-2.5 pr-14 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-[#A1A1A1] focus:outline-none opacity-60"
                                    />
                                    <div className="absolute right-3 w-8 h-4.5 bg-[#333333] rounded-full flex items-center px-0.5 opacity-60 cursor-not-allowed">
                                        <div className="w-3.5 h-3.5 bg-[#111111] rounded-full shadow-sm"></div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Environment Variables */}
                    <div className="border border-white/10 rounded-lg mb-8 overflow-hidden bg-[#000000]">
                        <button className="w-full flex items-center px-4 py-3.5 bg-transparent hover:bg-white/2 transition-colors border-b border-transparent">
                            <FiChevronDown className="text-[#A1A1A1] mr-3 w-4 h-4 transform -rotate-90" />
                            <span className="text-[14px] font-medium text-white">Environment Variables</span>
                        </button>
                        <div className="px-5 pb-5 pt-1 bg-transparent flex items-center justify-between">
                            <div className="text-[14px] text-[#A1A1A1]">
                                <span className="font-medium bg-white/9 text-white px-1.5 py-0.5 rounded text-[13px] mr-1.5 border border-white/5">Import .env</span>
                                or paste the .env contents <Link href="#" className="text-[#3291FF] hover:underline transition-colors">Learn more <span className="inline-block translate-y-px ml-0.5">↗</span></Link>
                            </div>
                            <button className="flex items-center px-3 py-1.5 bg-transparent border border-white/10 hover:border-white/20 hover:bg-white/2 rounded-md text-[13px] font-medium transition-colors text-white">
                                <FiPlus className="mr-1.5 w-4 h-4" /> Add More
                            </button>
                        </div>
                    </div>

                    <button className="w-full py-3 bg-[#EDEDED] text-black text-[15px] font-medium rounded-md hover:bg-white transition-colors shadow-sm">
                        Deploy
                    </button>

                </div>

                {/* Deployment Card */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-8 shadow-2xl relative overflow-hidden min-h-[220px]">
                    <h2 className="text-[20px] font-semibold mb-2 tracking-tight text-white relative z-10">Deployment</h2>
                    <p className="text-[14px] text-[#A1A1A1] relative z-10">
                        Once you&apos;re ready, start deploying to see the progress here..
                    </p>

                    {/* Globe wireframe background */}
                    <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-[700px] h-[350px] pointer-events-none opacity-[0.25]">
                        <svg viewBox="0 0 800 400" className="w-full h-full text-[#A1A1A1]" stroke="currentColor" fill="none">
                            {/* Latitude Lines */}
                            <path d="M0 400 Q400 150 800 400" strokeWidth="1" />
                            <path d="M70 400 Q400 220 730 400" strokeWidth="1" />
                            <path d="M160 400 Q400 290 640 400" strokeWidth="1" />
                            <path d="M280 400 Q400 360 520 400" strokeWidth="1" />

                            {/* Longitude Lines */}
                            <path d="M400 275 L400 400" strokeWidth="1" />
                            <path d="M400 275 Q320 340 250 400" strokeWidth="1" />
                            <path d="M400 275 Q480 340 550 400" strokeWidth="1" />
                            <path d="M400 275 Q220 340 100 400" strokeWidth="1" />
                            <path d="M400 275 Q580 340 700 400" strokeWidth="1" />
                        </svg>
                    </div>
                </div>

            </main>
        </div>
    );
}