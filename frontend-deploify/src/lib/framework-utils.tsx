import React from 'react';
import { SiNextdotjs, SiVite, SiReact, SiGo, SiPython, SiDocker, SiNodedotjs, SiExpress } from 'react-icons/si';

export const getFrameworkIcon = (framework: string, runtime: string) => {
    switch (framework) {
        case "nextjs": return <SiNextdotjs className="w-3.5 h-3.5 text-black" />;
        case "vite": return <SiVite className="w-3.5 h-3.5 text-[#646CFF]" />;
        case "cra": return <SiReact className="w-3.5 h-3.5 text-[#61DAFB]" />;
        case "go": return <SiGo className="w-3.5 h-3.5 text-[#00ADD8]" />;
        case "django":
        case "flask":
        case "fastapi":
        case "python": return <SiPython className="w-3.5 h-3.5 text-[#3776AB]" />;
        case "docker": return <SiDocker className="w-3.5 h-3.5 text-[#2496ED]" />;
        case "express": return <SiExpress className="w-3.5 h-3.5 text-black" />;
        default:
            if (runtime === "node") return <SiNodedotjs className="w-3.5 h-3.5 text-[#339933]" />;
            if (runtime === "go") return <SiGo className="w-3.5 h-3.5 text-[#00ADD8]" />;
            return <div className="w-3.5 h-3.5 bg-gray-500 rounded-sm" />;
    }
};

export const getFrameworkName = (framework: string, runtime: string) => {
    if (framework) return framework.charAt(0).toUpperCase() + framework.slice(1);
    if (runtime) return runtime.charAt(0).toUpperCase() + runtime.slice(1);
    return "Unknown";
};
