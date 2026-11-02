"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    FiSettings, FiSmile, FiHome,
    FiLifeBuoy, FiBook, FiLogOut
} from "react-icons/fi";

import Link from "next/link";
import Image from "next/image";
import { User } from "@/types";
import { useFeedbackStore } from "@/zustand/feedback.store";

export default function UserDropdown({ user }: { user?: User }) {
    const { openFeedback } = useFeedbackStore();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/logout`, {
                method: "GET",
                credentials: "include",
            });
            // Redirect to login page after successful logout
            router.push("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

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

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={() => setIsOpen(false)}
            />

            <div className="relative z-50" ref={dropdownRef}>
                {/* Avatar Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-8 h-8 rounded-full border border-white/10 bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center text-white font-bold text-xs ring-2 ring-transparent focus:ring-white/20 outline-none cursor-pointer overflow-hidden"
                >
                    {user?.avatarUrl ? (
                        <Image src={user.avatarUrl} alt={user.fullName || 'User'} width={32} height={32} className="w-full h-full object-cover" />
                    ) : (
                        user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'
                    )}
                </button>

                {/* Dropdown Menu */}
                <div
                    className={`absolute right-0 mt-2 w-72 bg-[#0f0f0f] border border-white/10 rounded-xl shadow-2xl overflow-hidden origin-top transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'opacity-100 scale-y-100 pointer-events-auto' : 'opacity-0 scale-y-95 pointer-events-none'}`}
                >
                    {/* User Info Header */}
                    <div className="p-4 flex items-center justify-between border-b border-white/10">
                        <div className="overflow-hidden pr-2">
                            <p className="text-white font-semibold text-[15px] truncate">{user?.fullName || 'User'}</p>
                            <p className="text-white/50 text-[13px] truncate">{user?.email || 'user@example.com'}</p>
                        </div>
                        <Link href="/dashboard/settings/account" className="text-white/50 hover:text-white transition-colors p-1 rounded-md hover:bg-white/5">
                            <FiSettings className="text-lg" />
                        </Link>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                        <MenuButton icon={<FiSmile />} label="Feedback" onClick={() => { openFeedback(); setIsOpen(false); }} />

                        <MenuItem icon={<FiHome />} label="Home Page" href="/" />
                        <MenuItem icon={<FiLifeBuoy />} label="About" href="/about" />
                        <MenuItem icon={<FiLifeBuoy />} label="Contact" href="/contact" />
                        <MenuItem icon={<FiBook />} label="Docs" href="/docs" />

                        <div className="h-px bg-white/10 mt-3 mb-1 mx-4"></div>

                        <MenuButton icon={<FiLogOut />} label="Log Out" onClick={handleLogout} />

                        <div className="h-px bg-white/10 mb-3 mt-1 mx-4"></div>

                    </div>

                    {/* Pro Upgrade */}
                    <div className="px-3 pb-3 bg-[#141414]">
                        <button className="w-full py-2.5 bg-white text-black rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors">
                            Upgrade to Pro
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

function MenuItem({ icon, label, href }: { icon: React.ReactNode, label: string, href: string }) {
    return (
        <Link href={href}
            className="flex items-center justify-between px-4 py-2.5 hover:bg-white/5 transition-colors cursor-pointer group"
        >
            <span className="text-sm font-medium text-white/90">{label}</span>
            <span className="text-white/40 group-hover:text-white/80 transition-colors">{icon}</span>
        </Link>
    );
}

function MenuButton({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick?: () => void }) {
    return (
        <div
            className="flex items-center justify-between px-4 py-2.5 hover:bg-white/5 transition-colors cursor-pointer group"
            onClick={onClick}
        >
            <span className="text-sm font-medium text-white/90">{label}</span>
            <span className="text-white/40 group-hover:text-white/80 transition-colors">{icon}</span>
        </div>
    );
}
