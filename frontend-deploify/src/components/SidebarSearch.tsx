"use client";

import { useState, useRef, useEffect } from "react";
import { FiSearch } from "react-icons/fi";
import Link from "next/link";

type SearchItem = {
    label: string;
    labelNode?: React.ReactNode;
    href: string;
    icon: React.ReactNode;
};

export default function SidebarSearch({ items }: { items: SearchItem[] }) {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const dialogRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Handle closing when clicking outside or pressing Escape
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setIsOpen(false);
        }

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    // Global shortcut to open search
    useEffect(() => {
        function handleGlobalKeyDown(event: KeyboardEvent) {
            const target = event.target as HTMLElement;
            const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;

            if (!isInput && event.key.toLowerCase() === "f") {
                event.preventDefault();
                setIsOpen(true);
            }
        }

        document.addEventListener("keydown", handleGlobalKeyDown);
        return () => {
            document.removeEventListener("keydown", handleGlobalKeyDown);
        };
    }, []);

    // Focus input when opened
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const filteredItems = items.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div className="relative mb-5 z-50 w-full" ref={dialogRef}>
            {/* Base Search Input (visible when dialog is closed) */}
            <div
                className={`relative cursor-pointer transition-opacity duration-200 ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
                onClick={() => setIsOpen(true)}
            >
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-[15px]" />
                <input
                    type="text"
                    placeholder="Find..."
                    readOnly
                    className="w-full pl-9 pr-8 py-2 bg-[#0a0a0a] border border-white/10 rounded-md text-[13px] outline-none focus:border-white/30 transition-colors placeholder:text-white/40 text-white cursor-pointer pointer-events-none"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center bg-transparent border border-white/20 rounded-[4px] text-[10px] font-bold text-white/50">
                    F
                </div>
            </div>

            {/* Search Dialog */}
            <div
                className={`absolute top-0 -left-1 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden origin-top-left transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'w-[370px] opacity-100 scale-100 pointer-events-auto' : 'w-[226px] opacity-0 scale-95 pointer-events-none'}`}
            >
                {/* Search Header inside dialog */}
                <div className="flex items-center px-4 py-3 border-b border-white/10">
                    <FiSearch className="text-white/50 text-[17px] shrink-0 mr-3" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Find..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-full bg-transparent border-none outline-none text-white text-[14px] placeholder:text-white/40"
                    />
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                        }}
                        className="ml-2 shrink-0 bg-transparent border border-white/20 rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        Esc
                    </button>
                </div>

                {/* Search Results */}
                <div className="max-h-[350px] overflow-y-auto custom-scrollbar py-2">
                    {filteredItems.length > 0 ? (
                        filteredItems.map((item, index) => {
                            return (
                                <Link
                                    href={item.href}
                                    key={index}
                                    onClick={() => {
                                        setIsOpen(false);
                                        setQuery("");
                                    }}
                                    className="flex items-center gap-3.5 px-4 py-2.5 hover:bg-white/5 cursor-pointer transition-colors"
                                >
                                    <div className="text-white/50 shrink-0 flex items-center justify-center">
                                        {item.icon}
                                    </div>
                                    <span className="text-[14px] font-medium text-white/90 leading-tight">
                                        {item.labelNode || item.label}
                                    </span>
                                </Link>
                            );
                        })
                    ) : (
                        <div className="px-4 py-8 text-center text-[13px] text-white/50">
                            No matching results found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
