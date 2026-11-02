"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function NavItem({
    icon,
    label,
    href = "#",
}: {
    icon: React.ReactNode,
    label: string,
    href?: string,
}) {
    const pathname = usePathname();
    
    // Exact match for the dashboard root, otherwise check if the path starts with the href
    const active = href === "/dashboard" 
        ? pathname === "/dashboard" 
        : pathname?.startsWith(href);

    return (
        <Link href={href}
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-md cursor-pointer transition-colors ${active
                ? 'bg-[#1a1a1a] text-white'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}>
            <span className={`${active ? 'text-white/90' : 'text-white/50'} flex items-center justify-center`}>
                {icon}
            </span>
            <span className="text-[14px] font-medium">{label}</span>
        </Link>
    );
}
