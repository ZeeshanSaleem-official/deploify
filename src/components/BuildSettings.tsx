"use client";

import { useState } from "react";
import { FiChevronDown, FiInfo } from "react-icons/fi";
import { Service } from "@/app/new-project/page";

interface BuildSettingsProps {
    svc: Service;
    index: number;
    updateService: (index: number, field: keyof Service, value: string | number) => void;
}

export default function BuildSettings({ svc, index, updateService }: BuildSettingsProps) {
    const [buildSettingsOpen, setBuildSettingsOpen] = useState(false);

    return (
        <div className="border border-white/10 rounded-lg overflow-hidden bg-[#000000]">
            <button
                onClick={() => setBuildSettingsOpen(!buildSettingsOpen)}
                className="w-full flex items-center px-4 py-3.5 bg-transparent hover:bg-white/5 transition-colors border-b border-white/10"
            >
                <FiChevronDown className={`text-[#A1A1A1] mr-3 w-4 h-4 transition-transform ${buildSettingsOpen ? '' : '-rotate-90'}`} />
                <span className="text-[14px] font-medium text-white">Build and Output Settings</span>
            </button>

            <div className={`grid transition-all duration-300 ease-in-out ${buildSettingsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                    <div className="px-5 pb-5 pt-4 bg-transparent space-y-5">
                        {/* Build Command */}
                    <div>
                        <div className="flex items-center mb-2">
                            <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Build Command</label>
                            <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                        </div>
                        <input
                            type="text"
                            value={svc.buildCommand}
                            onChange={(e) => updateService(index, "buildCommand", e.target.value)}
                            placeholder="'npm run build' or 'next build'"
                            className="w-full px-3 py-2.5 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-white focus:border-white/30 outline-none transition-colors"
                        />
                    </div>

                    {/* Install Command */}
                    <div>
                        <div className="flex items-center mb-2">
                            <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Install Command</label>
                            <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                        </div>
                        <input
                            type="text"
                            value={svc.installCommand}
                            onChange={(e) => updateService(index, "installCommand", e.target.value)}
                            placeholder="'npm install'"
                            className="w-full px-3 py-2.5 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-white focus:border-white/30 outline-none transition-colors"
                        />
                    </div>

                    {/* Output Directory or Start Command */}
                    {svc.serviceType === "static_site" ? (
                        <div>
                            <div className="flex items-center mb-2">
                                <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Output Directory</label>
                                <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                            </div>
                            <input
                                type="text"
                                value={svc.outputDirectory}
                                onChange={(e) => updateService(index, "outputDirectory", e.target.value)}
                                placeholder="Next.js default"
                                className="w-full px-3 py-2.5 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-white focus:border-white/30 outline-none transition-colors"
                            />
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <div className="flex items-center mb-2">
                                    <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Start Command</label>
                                    <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                                </div>
                                <input
                                    type="text"
                                    value={svc.startCommand}
                                    onChange={(e) => updateService(index, "startCommand", e.target.value)}
                                    placeholder="npm start"
                                    className="w-full px-3 py-2.5 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-white focus:border-white/30 outline-none transition-colors"
                                />
                            </div>
                            <div>
                                <div className="flex items-center mb-2">
                                    <label className="text-[13px] text-[#A1A1A1] mr-1.5 font-medium">Port</label>
                                    <FiInfo className="text-[#666666] w-3.5 h-3.5 hover:text-[#A1A1A1] transition-colors cursor-help" />
                                </div>
                                <input
                                    type="number"
                                    value={svc.port}
                                    onChange={(e) => updateService(index, "port", parseInt(e.target.value) || 3000)}
                                    className="w-full px-3 py-2.5 bg-[#111111] border border-white/5 rounded-md text-[13px] font-mono placeholder:text-[#666666] text-white focus:border-white/30 outline-none transition-colors"
                                />
                            </div>
                        </div>
                    )}
                    </div>
                </div>
            </div>
        </div>
    );
}
