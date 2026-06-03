"use client";

import React, { useEffect, useState } from "react";

interface TocLink {
    id: string;
    label: string;
}

interface Props {
    links: TocLink[];
    accentColor?: string;
}

export default function TableOfContents({ links, accentColor = "text-purple-400" }: Props) {
    const [activeId, setActiveId] = useState<string>(links[0]?.id || "");

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visibleEntries = entries.filter((entry) => entry.isIntersecting);
                if (visibleEntries.length > 0) {
                    // Always pick the one closest to the top of the viewport
                    visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                    setActiveId(visibleEntries[0].target.id);
                }
            },
            { rootMargin: "-100px 0px -40% 0px", threshold: 0 }
        );

        links.forEach((link) => {
            const element = document.getElementById(link.id);
            if (element) {
                observer.observe(element);
            }
        });

        return () => {
            observer.disconnect();
        };
    }, [links]);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            // Scroll to the element minus a 120px offset to account for some top breathing room
            const y = element.getBoundingClientRect().top + window.scrollY - 120;
            window.scrollTo({ top: y, behavior: "smooth" });
            setActiveId(id);
            window.history.pushState(null, "", `#${id}`);
        }
    };

    return (
        <aside className="hidden lg:block w-64 shrink-0 sticky top-32">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6">On this page</h3>
            <div className="relative">
                {/* Subtle left border track */}
                <div className="absolute left-0 top-0 bottom-0 w-px bg-white/10" />
                <ul className="space-y-4 text-sm text-zinc-400 font-sans relative">
                    {links.map((link) => {
                        const isActive = activeId === link.id;
                        return (
                            <li key={link.id} className="relative">
                                {/* Active indicator dot */}
                                <div
                                    className={`absolute left-[-5px] top-1/2 -translate-y-1/2 w-[9px] h-[9px] rounded-full transition-all duration-300 ${isActive ? `bg-current ${accentColor} scale-100 opacity-100` : 'scale-0 opacity-0'}`}
                                />
                                <a
                                    href={`#${link.id}`}
                                    onClick={(e) => handleClick(e, link.id)}
                                    className={`block pl-4 transition-all duration-300 ${isActive ? `${accentColor} translate-x-1` : "hover:text-white"
                                        }`}
                                >
                                    {link.label}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </aside>
    );
}
