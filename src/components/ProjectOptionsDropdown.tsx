"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { FiMoreHorizontal, FiStar, FiEye, FiList, FiGlobe, FiSettings } from "react-icons/fi";

import { toggleProjectFavorite } from "@/actions/project.actions";
import { toast } from "sonner";

export default function ProjectOptionsDropdown({ projectId, projectSlug, isFavorite }: { projectId: string, projectSlug: string, isFavorite: boolean }) {
   const [isOpen, setIsOpen] = useState(false);
   const dropdownRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
         if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsOpen(false);
         }
      }

      if (isOpen) {
         document.addEventListener("mousedown", handleClickOutside);
      } else {
         document.removeEventListener("mousedown", handleClickOutside);
      }

      return () => {
         document.removeEventListener("mousedown", handleClickOutside);
      };
   }, [isOpen]);

   return (
      <div className="relative" ref={dropdownRef}>
         <div
            className="text-white/60 hover:text-white transition-colors cursor-pointer p-1"
            onClick={(e) => {
               e.preventDefault();
               e.stopPropagation();
               setIsOpen(!isOpen);
            }}
         >
            <FiMoreHorizontal className="text-xl" />
         </div>

         <div
            className={`absolute right-0 top-full mt-1 w-[220px] bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl z-50 py-1.5 overflow-hidden transition-all duration-200 ease-out origin-top-right ${isOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
               }`}
         >
            <button
               onClick={async (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsOpen(false);
                  const result = await toggleProjectFavorite(projectId, !isFavorite);
                  if (result.error) {
                     toast.error(result.error);
                  } else {
                     toast.success(isFavorite ? "Removed from favorites." : "Added to favorites.");
                  }
               }}
               className="w-full px-4 py-2 text-[14px] text-white hover:bg-white/5 flex items-center justify-between text-left transition-colors"
            >
               <span>{isFavorite ? "Remove Favorite" : "Add Favorite"}</span>
               <FiStar className={`text-[15px] ${isFavorite ? "text-yellow-400 fill-yellow-400" : "text-white/60"}`} />
            </button>

            <Link href={`/dashboard/projects/${projectSlug}`} className="w-full px-4 py-2 text-[14px] text-white hover:bg-white/5 flex items-center justify-between text-left transition-colors">
               <span>View</span>
               <FiEye className="text-white/60 text-[15px]" />
            </Link>

            <button className="w-full px-4 py-2 text-[14px] text-white hover:bg-white/5 flex items-center justify-between text-left transition-colors">
               <span>Logs</span>
               <FiList className="text-white/60 text-[15px]" />
            </button>

            <button className="w-full px-4 py-2 text-[14px] text-white hover:bg-white/5 flex items-center justify-between text-left transition-colors">
               <span>Manage Domains</span>
               <FiGlobe className="text-white/60 text-[15px]" />
            </button>

            <Link href={`/dashboard/projects/${projectSlug}/settings`} className="w-full px-4 py-2 text-[14px] text-white hover:bg-white/5 flex items-center justify-between text-left transition-colors">
               <span>Settings</span>
               <FiSettings className="text-white/60 text-[15px]" />
            </Link>

         </div>
      </div>
   );
}
