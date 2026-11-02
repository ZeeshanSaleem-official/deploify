"use client";

import { useState, useRef } from "react";
import { FiChevronDown, FiPlus, FiTrash2, FiUpload, FiCheck } from "react-icons/fi";

export interface EnvVar {
    key: string;
    value: string;
    isSecret: boolean;
}

interface EnvironmentVariablesProps {
    envVars: EnvVar[];
    setEnvVars: (envVars: EnvVar[]) => void;
}

export default function EnvironmentVariables({ envVars, setEnvVars }: EnvironmentVariablesProps) {
    const [envVarsOpen, setEnvVarsOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            if (!content) return;

            const lines = content.split('\n');
            const newVars: EnvVar[] = [];

            lines.forEach((line) => {
                const trimmed = line.trim();
                // Ignore comments and empty lines
                if (!trimmed || trimmed.startsWith('#')) return;

                const firstEqualsIdx = trimmed.indexOf('=');
                if (firstEqualsIdx > -1) {
                    const key = trimmed.substring(0, firstEqualsIdx).trim();
                    let value = trimmed.substring(firstEqualsIdx + 1).trim();

                    // Remove quotes if present
                    if (
                        (value.startsWith('"') && value.endsWith('"')) ||
                        (value.startsWith("'") && value.endsWith("'"))
                    ) {
                        value = value.substring(1, value.length - 1);
                    }

                    if (key) {
                        newVars.push({ key, value, isSecret: true });
                    }
                }
            });

            if (newVars.length > 0) {
                // Keep existing non-empty rows and append the new ones
                const currentVars = envVars.filter(v => v.key || v.value);
                setEnvVars([...currentVars, ...newVars]);
            }

            // Reset file input so the same file can be selected again if needed
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="border border-white/10 rounded-lg mb-8 overflow-hidden bg-[#000000]">
            <button
                onClick={() => setEnvVarsOpen(!envVarsOpen)}
                className={`w-full flex items-center px-4 py-3.5 bg-transparent hover:bg-white/5 transition-colors border-b border-transparent ${envVarsOpen && 'bg-white/5'}`}>
                <FiChevronDown className={`text-[#A1A1A1] mr-3 w-4 h-4 transition-transform ${envVarsOpen ? '' : '-rotate-90'}`} />
                <span className="text-[14px] font-medium text-white">Environment Variables</span>
            </button>

            <div className={`grid transition-all duration-300 ease-in-out ${envVarsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                    <div className="pt-1 bg-transparent space-y-4">
                        {envVars.length > 0 && (
                            <div className="px-5 grid grid-cols-[1fr_1fr_60px_60px] gap-2 mt-5 mb-2">
                                <div className="text-[10px] font-medium text-[#A1A1A1] uppercase tracking-wider">Key</div>
                                <div className="text-[10px] font-medium text-[#A1A1A1] uppercase tracking-wider">Value</div>
                                <div className="text-[10px] font-medium text-[#A1A1A1] uppercase tracking-wider text-center">Secret</div>
                                <div className="text-[10px] font-medium text-[#A1A1A1] uppercase tracking-wider text-center">Delete</div>
                            </div>
                        )}

                        {envVars.map((envVar, index) => (
                            <div key={index} className="grid grid-cols-[1fr_1fr_60px_60px] gap-2 px-5">
                                <input
                                    type="text"
                                    placeholder="Key (e.g. DATABASE_URL)"
                                    value={envVar.key}
                                    onChange={(e) => {
                                        const newEnvVars = [...envVars];
                                        newEnvVars[index].key = e.target.value;
                                        setEnvVars(newEnvVars);
                                    }}
                                    className="w-full px-3 py-2 bg-[#111111] border border-white/10 rounded-md text-[13px] outline-none focus:border-white/30 font-mono text-white"
                                />
                                <input
                                    type={envVar.isSecret !== false ? "password" : "text"}
                                    placeholder="Value"
                                    value={envVar.value}
                                    onChange={(e) => {
                                        const newEnvVars = [...envVars];
                                        newEnvVars[index].value = e.target.value;
                                        setEnvVars(newEnvVars);
                                    }}
                                    className="w-full px-3 py-2 bg-[#111111] border border-white/10 rounded-md text-[13px] outline-none focus:border-white/30 font-mono text-white"
                                />
                                <button
                                    onClick={() => {
                                        const newEnvVars = [...envVars];
                                        newEnvVars[index].isSecret = envVar.isSecret !== false ? false : true;
                                        setEnvVars(newEnvVars);
                                    }}
                                    className="w-full flex items-center justify-center py-2 group"
                                    title={envVar.isSecret !== false ? "Secret (Masked)" : "Plaintext"}
                                >
                                    <div className={`rounded-[4px] border flex items-center justify-center transition-colors ${envVar.isSecret !== false ? 'bg-white border-white text-black' : 'bg-[#111111] border-white/20 text-transparent group-hover:border-white/40'}`}>
                                        <FiCheck className="w-3 h-3" strokeWidth={4} />
                                    </div>
                                </button>
                                <button
                                    onClick={() => {
                                        const newEnvVars = envVars.filter((_, i) => i !== index);
                                        setEnvVars(newEnvVars);
                                    }}
                                    className="w-full text-[#A1A1A1] hover:bg-white/5 border border-transparent hover:border-white/10 rounded-md hover:text-red-400 transition-colors flex items-center justify-center"
                                >
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="text-sm mt-5 bg-white/5 py-3 text-[#A1A1A1] flex justify-between items-center px-5">
                        <div className="w-full flex gap-4 justify-end">
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center text-[13px] text-[#A1A1A1] font-mono bg-[#222222] px-2 py-0.5 rounded border border-white/5 hover:bg-[#2A2A2A] hover:text-white transition-colors"
                            >
                                <FiUpload className="mr-1.5 w-3.5 h-3.5" /> Import .env file
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                className="hidden"
                                accept=".env,text/plain"
                            />
                            <button
                                onClick={() => setEnvVars([...envVars, { key: "", value: "", isSecret: true }])}
                                className="flex items-center text-[13px] text-[#A1A1A1] font-mono bg-[#222222] px-2 py-0.5 rounded border border-white/5 hover:bg-[#2A2A2A] hover:text-white transition-colors"
                            >
                                <FiPlus className="mr-1.5 w-3.5 h-3.5" /> Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
