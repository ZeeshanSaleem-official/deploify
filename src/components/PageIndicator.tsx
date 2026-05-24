"use client";

import { usePathname } from "next/navigation";

export default function PageIndicator() {
    const pathname = usePathname() || "";

    const segments = pathname.split('/').filter(Boolean);

    // The base path is /u/[id], so anything after index 1 is the subpage
    let pageName = "Overview";

    if (segments.length >= 2) {
        const subSegments = segments.slice(1);
        pageName = subSegments
            .map(s => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' '))
            .join(' / ');
    }

    return (
        <div className="text-[14px] font-medium text-white/90">
            {pageName}
        </div>
    );
}
