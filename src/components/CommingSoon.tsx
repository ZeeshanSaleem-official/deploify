"use client";

import React from "react";
import { FiTool, FiCode } from "react-icons/fi";
import { useRouter } from "next/navigation";

interface ComingSoonProps {
   title?: string;
   description?: string;
}

export default function ComingSoon({
   title = "Under Construction",
   description = "We're currently building this feature. Check back soon as we continuously roll out new updates to improve your experience."
}: ComingSoonProps) {
   const router = useRouter();

   return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 h-full min-h-[60vh] text-center w-full">
         <div className="relative mb-8 flex justify-center">
            {/* Subtle Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/5 blur-[50px] rounded-full w-40 h-40 -z-10" />

            {/* Icon Container */}
            <div className="w-24 h-24 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden group">
               <div className="absolute inset-0 bg-linear-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

               {/* Animated Icons */}
               <div className="relative">
                  <FiTool className="w-10 h-10 text-white/70 group-hover:text-white transition-colors duration-500" />
                  <div className="absolute -bottom-2 -right-2 bg-black rounded-full p-1 border border-white/10">
                     <FiCode className="w-3.5 h-3.5 text-blue-400" />
                  </div>
               </div>
            </div>
         </div>

         <h2 className="text-2xl md:text-3xl font-bold text-white mb-3 tracking-tight">
            {title}
         </h2>

         <p className="text-white/50 max-w-[400px] text-[15px] leading-relaxed mx-auto mb-8">
            {description}
         </p>

         <div className="flex items-center justify-center gap-4">
            <button
               onClick={() => router.back()}
               className="px-6 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-sm font-medium transition-all active:scale-95"
            >
               Go Back
            </button>
         </div>
      </div>
   );
}
