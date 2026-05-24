"use client";

import { useState, useRef, useEffect } from "react";
import { FiBell, FiSettings, FiInbox } from "react-icons/fi";

export default function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("Inbox");
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const tabs = ["Inbox", "Archive", "Comments"];

    return (
        <div className="relative z-50" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-8 h-8 rounded-full border border-white/10 bg-transparent hover:bg-white/5 transition-colors flex items-center justify-center text-white/70 hover:text-white outline-none cursor-pointer"
            >
                <FiBell size={14} />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-[420px] h-[500px] bg-black border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 pt-4 border-b border-white/10">
                        <div className="flex items-center gap-6">
                            {tabs.map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`pb-4 text-[15px] font-medium transition-colors border-b-2 ${activeTab === tab
                                        ? "border-white text-white"
                                        : "border-transparent text-white/50 hover:text-white/80"
                                        }`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                        <button className="text-white/50 hover:text-white transition-colors pb-4">
                            <FiSettings className="text-[18px]" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-black">
                        <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-4">
                            <FiInbox className="text-white/50 text-[24px]" />
                        </div>
                        <p className="text-white/60 text-[15px] font-medium">No new notifications</p>
                    </div>
                </div>
            )}
        </div>
    );
}
