"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { FaGithub, FaGitlab, FaBitbucket } from "react-icons/fa";
import { FiChevronDown, FiSearch } from "react-icons/fi";

type Connection = {
    provider: string;
    providerUsername: string;
};

interface RepositoryBrowserProps {
    connections: Connection[];
}

const PROVIDERS = [
    { id: "github", name: "GitHub", icon: FaGithub, connectUrl: "/api/v1/oauth/github" },
    { id: "gitlab", name: "GitLab", icon: FaGitlab, connectUrl: "/api/v1/oauth/gitlab" },
    { id: "bitbucket", name: "Bitbucket", icon: FaBitbucket, connectUrl: "/api/v1/oauth/bitbucket" },
];

export default function RepositoryBrowser({ connections }: RepositoryBrowserProps) {
    // Determine the default selected provider based on connected ones
    const connectedProviders = PROVIDERS.filter(p => connections.some(c => c.provider === p.id));
    const disconnectedProviders = PROVIDERS.filter(p => !connections.some(c => c.provider === p.id));

    const [selectedProviderId, setSelectedProviderId] = useState<string | null>(
        connectedProviders.length > 0 ? connectedProviders[0].id : null
    );
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const selectedProvider = PROVIDERS.find(p => p.id === selectedProviderId);
    const selectedConnection = connections.find(c => c.provider === selectedProviderId);
    const SelectedIcon = selectedProvider?.icon || FaGithub;

    return (
        <div className="w-full">
            {connectedProviders.length === 0 ? (
                // No connections at all
                <div className="text-white/40 p-8 text-center border border-white/10 rounded-xl bg-[#0a0a0a] flex flex-col items-center justify-center space-y-6">
                    <div className="flex items-center justify-center gap-4 text-white/20">
                        <FaGithub className="text-4xl" />
                        <FaGitlab className="text-4xl" />
                        <FaBitbucket className="text-4xl" />
                    </div>
                    <p>Please connect a Git provider to view repositories.</p>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                        {disconnectedProviders.map(provider => {
                            const Icon = provider.icon;
                            return (
                                <Link
                                    key={provider.id}
                                    href={provider.connectUrl}
                                    prefetch={false}
                                    className="flex items-center gap-2 px-6 py-2.5 font-semibold bg-white text-black rounded-lg transition-all hover:bg-gray-200"
                                >
                                    <Icon className="text-lg" /> Connect {provider.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            ) : (
                // At least one connection
                <>
                    <div className="flex flex-col gap-4 mb-6">
                        {/* Dropdown Selector */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-lg w-full hover:bg-[#111111] transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <SelectedIcon className="text-lg text-white" />
                                    <span className="text-sm font-medium text-white truncate max-w-[150px]">
                                        {selectedConnection?.providerUsername}
                                    </span>
                                </div>
                                <FiChevronDown className={`text-white/50 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div className="absolute top-full left-0 mt-2 w-full bg-[#111] border border-white/10 rounded-lg shadow-xl overflow-hidden z-20">
                                    {connectedProviders.map(provider => {
                                        const conn = connections.find(c => c.provider === provider.id);
                                        const Icon = provider.icon;
                                        return (
                                            <button
                                                key={provider.id}
                                                onClick={() => {
                                                    setSelectedProviderId(provider.id);
                                                    setIsDropdownOpen(false);
                                                }}
                                                className={`w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors text-left ${selectedProviderId === provider.id ? 'bg-white/5' : ''}`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Icon className="text-lg text-white" />
                                                    <div className="flex flex-col">
                                                        <span className="text-xs text-white/50">{provider.name}</span>
                                                        <span className="text-sm font-medium text-white">{conn?.providerUsername}</span>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}

                                    {disconnectedProviders.length > 0 && (
                                        <>
                                            <div className="h-px bg-white/10 my-1 mx-2"></div>
                                            {disconnectedProviders.map(provider => {
                                                const Icon = provider.icon;
                                                return (
                                                    <div
                                                        key={provider.id}
                                                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-2 text-white">
                                                            <Icon className="text-lg" />
                                                            <span className="text-sm font-medium">{provider.name}</span>
                                                        </div>
                                                        <Link
                                                            href={provider.connectUrl}
                                                            prefetch={false}
                                                            className="px-4 py-1.5 bg-transparent hover:bg-white/10 border border-white/10 rounded-lg text-[13px] font-medium transition-colors text-white"
                                                        >
                                                            Connect
                                                        </Link>
                                                    </div>
                                                );
                                            })}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Search Input */}
                        <div className="relative flex-1">
                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                            <input
                                type="text"
                                placeholder={`Search ${selectedProvider?.name || ''} repositories...`}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/30 text-white"
                            />
                        </div>
                    </div>

                    {/* Repositories List Placeholder */}
                    <div className="border border-white/10 rounded-xl overflow-hidden bg-white/3 p-8 text-center text-white/40 mb-6 min-h-72 flex flex-col justify-center items-center">
                        Repositories fetching logic for {selectedProvider?.name} goes here...
                    </div>

                </>
            )}
        </div>
    );
}
