"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { FaGithub, FaGitlab, FaBitbucket } from "react-icons/fa";
import { FiChevronDown, FiSearch, FiLock, FiGlobe, FiGitBranch, FiLoader } from "react-icons/fi";
import axiosInstance from "@/lib/axios";

type Connection = {
    provider: string;
    providerUsername: string;
};

type Repository = {
    id: number;
    name: string;
    fullName: string;
    private: boolean;
    htmlUrl: string;
    description: string;
    defaultBranch: string;
    language: string;
    updatedAt: string;
};

interface RepositoryBrowserProps {
    connections: Connection[];
}

const PROVIDERS = [
    {
        id: "github", name: "GitHub", icon: FaGithub,
        connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/github`
    },
    {
        id: "gitlab", name: "GitLab", icon: FaGitlab,
        connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/gitlab`
    },
    {
        id: "bitbucket", name: "Bitbucket", icon: FaBitbucket,
        connectUrl: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/oauth/bitbucket`
    },
];

// Language color map for the dot indicator
const LANG_COLORS: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    Python: "#3572A5",
    Go: "#00ADD8",
    Rust: "#dea584",
    Java: "#b07219",
    Ruby: "#701516",
    PHP: "#4F5D95",
    "C#": "#178600",
    "C++": "#f34b7d",
    C: "#555555",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Shell: "#89e051",
    Dart: "#00B4AB",
    Kotlin: "#A97BFF",
    Swift: "#F05138",
    Vue: "#41b883",
    Svelte: "#ff3e00",
};

function formatTimeAgo(dateString: string) {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) return `${diffInDays}d ago`;

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function RepositoryBrowser({ connections }: RepositoryBrowserProps) {
    // Determine the default selected provider based on connected ones
    const connectedProviders = PROVIDERS.filter(p => connections.some(c => c.provider === p.id));
    const disconnectedProviders = PROVIDERS.filter(p => !connections.some(c => c.provider === p.id));

    const [selectedProviderId, setSelectedProviderId] = useState<string | null>(
        connectedProviders.length > 0 ? connectedProviders[0].id : null
    );
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [repos, setRepos] = useState<Repository[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

    // Fetch repos when the selected provider changes
    const fetchRepos = useCallback(async (provider: string) => {
        setIsLoading(true);
        setError(null);
        setRepos([]);
        try {
            const res = await axiosInstance.get(`/oauth/repos?provider=${provider}`);
            setRepos(res.data.data || []);
        } catch (err: unknown) {
            if (err && typeof err === "object" && "response" in err) {
                const axiosErr = err as { response?: { data?: { error?: string } } };
                setError(axiosErr.response?.data?.error || "Failed to fetch repositories.");
            } else {
                setError("Failed to fetch repositories.");
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (selectedProviderId) {
            fetchRepos(selectedProviderId);
        }
    }, [selectedProviderId, fetchRepos]);

    const selectedProvider = PROVIDERS.find(p => p.id === selectedProviderId);
    const selectedConnection = connections.find(c => c.provider === selectedProviderId);
    const SelectedIcon = selectedProvider?.icon || FaGithub;

    // Filter repos by search
    const filteredRepos = repos.filter(repo =>
        repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
                                                    setSearchQuery("");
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
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`Search ${selectedProvider?.name || ''} repositories...`}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-lg text-sm outline-none focus:border-white/30 transition-colors placeholder:text-white/30 text-white"
                            />
                        </div>
                    </div>

                    {/* Repositories List */}
                    <div className="border border-white/10 rounded-xl overflow-hidden bg-[#0a0a0a] mb-6 min-h-72">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-16 text-white/40 gap-3">
                                <FiLoader className="text-2xl animate-spin" />
                                <p className="text-sm">Fetching repositories...</p>
                            </div>
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center py-16 text-white/40 gap-3">
                                <p className="text-sm text-red-400/80">{error}</p>
                                <button
                                    onClick={() => selectedProviderId && fetchRepos(selectedProviderId)}
                                    className="text-xs text-white/50 hover:text-white transition-colors underline underline-offset-2"
                                >
                                    Try again
                                </button>
                            </div>
                        ) : filteredRepos.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-16 text-white/40 gap-2">
                                <p className="text-sm">
                                    {searchQuery
                                        ? "No repositories match your search."
                                        : "No repositories found."}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-white/6">
                                {filteredRepos.map((repo) => (
                                    <div
                                        key={repo.id}
                                        className="flex items-center justify-between px-5 py-4 hover:bg-white/3 transition-colors group"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[15px] font-semibold text-white truncate">
                                                    {repo.name}
                                                </span>
                                                {repo.private ? (
                                                    <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-white/5 border border-white/10 rounded-full text-white/50">
                                                        <FiLock className="text-[9px]" />
                                                        Private
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-white/5 border border-white/10 rounded-full text-white/50">
                                                        <FiGlobe className="text-[9px]" />
                                                        Public
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-white/40">
                                                {repo.language && (
                                                    <span className="flex items-center gap-1.5">
                                                        <span
                                                            className="w-2.5 h-2.5 rounded-full inline-block"
                                                            style={{
                                                                backgroundColor:
                                                                    LANG_COLORS[repo.language] || "#8b949e",
                                                            }}
                                                        />
                                                        {repo.language}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1">
                                                    <FiGitBranch className="text-[11px]" />
                                                    {repo.defaultBranch}
                                                </span>
                                                <span>{formatTimeAgo(repo.updatedAt)}</span>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/dashboard/new?repoUrl=${encodeURIComponent(repo.htmlUrl)}`}
                                            className="ml-4 px-4 py-1.5 bg-white text-black text-[13px] font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200 shrink-0"
                                        >
                                            Import
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </>
            )}
        </div>
    );
}
