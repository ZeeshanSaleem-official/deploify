"use client";

import React, { useState, useEffect, useCallback } from "react";
import axios from "@/lib/axios";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { FiMonitor, FiSmartphone, FiTrash2, FiLoader, FiLogOut } from "react-icons/fi";
import { useConfirmAction } from "@/zustand/confirm-action.store";

interface Session {
    id: string;
    userAgent: string;
    clientIp: string;
    expiresAt: string;
    createdAt: string;
    isCurrent: boolean;
}

export default function SessionsPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const confirmAction = useConfirmAction();

    const fetchSessions = useCallback(async () => {
        try {
            const { data } = await axios.get("/users/me/sessions");
            if (data?.data) {
                setSessions(data.data);
            }
        } catch (error: unknown) {
            toast.error("Failed to fetch sessions.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSessions();
    }, [fetchSessions]);

    const handleDeleteSession = (sessionId: string) => {
        confirmAction({
            title: "Revoke Session",
            description: "Are you sure you want to revoke this session? The device will be logged out immediately.",
            confirmLabel: "Revoke",
            cancelLabel: "Cancel",
            variant: "danger",
            onConfirm: async () => {
                try {
                    await axios.delete(`/users/me/sessions/${sessionId}`);
                    toast.success("Session revoked successfully.");
                    fetchSessions();
                } catch (error: unknown) {
                    const message =
                        error instanceof AxiosError
                            ? error.response?.data?.message || error.response?.data?.error
                            : undefined;
                    toast.error(message || "Failed to revoke session.");
                }
            }
        });
    };

    const handleDeleteAllOtherSessions = () => {
        confirmAction({
            title: "Revoke All Other Sessions",
            description: "This will immediately log you out of all other devices except this one.",
            confirmLabel: "Revoke All Others",
            cancelLabel: "Cancel",
            variant: "danger",
            onConfirm: async () => {
                try {
                    await axios.delete("/users/me/sessions");
                    toast.success("All other sessions have been revoked.");
                    fetchSessions();
                } catch (error: unknown) {
                    const message =
                        error instanceof AxiosError
                            ? error.response?.data?.message || error.response?.data?.error
                            : undefined;
                    toast.error(message || "Failed to revoke other sessions.");
                }
            }
        });
    };

    const parseUserAgent = (ua: string) => {
        if (!ua) return "Unknown Device";
        const lowerUa = ua.toLowerCase();
        let browser = "Unknown Browser";
        if (lowerUa.includes("firefox")) browser = "Firefox";
        else if (lowerUa.includes("edg/")) browser = "Edge";
        else if (lowerUa.includes("chrome")) browser = "Chrome";
        else if (lowerUa.includes("safari")) browser = "Safari";
        
        let os = "Unknown OS";
        if (lowerUa.includes("win")) os = "Windows";
        else if (lowerUa.includes("mac")) os = "MacOS";
        else if (lowerUa.includes("linux")) os = "Linux";
        else if (lowerUa.includes("android")) os = "Android";
        else if (lowerUa.includes("iphone") || lowerUa.includes("ipad")) os = "iOS";
        
        return `${browser} on ${os}`;
    };

    if (isLoading) {
        return (
            <div className="px-10 py-12 flex items-center justify-center">
                <FiLoader className="animate-spin text-white/50 text-2xl" />
            </div>
        );
    }

    return (
        <div className="px-10">
            <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-4">
                        <h3 className="text-[20px] font-semibold text-white">Active Sessions</h3>
                        {sessions.length > 1 && (
                            <button
                                onClick={handleDeleteAllOtherSessions}
                                className="px-4 py-1.5 bg-[#111] border border-white/20 text-white text-[13px] font-medium rounded-md hover:bg-[#222] transition-colors flex items-center gap-2"
                            >
                                <FiLogOut />
                                Revoke All Others
                            </button>
                        )}
                    </div>
                    <p className="text-[14px] text-white/70 mb-6 max-w-2xl">
                        These are the devices that have logged into your account. Revoke any sessions that you do not recognize.
                    </p>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {sessions.map((session) => {
                            const isMobile = session.userAgent.toLowerCase().includes("mobi");
                            const deviceName = parseUserAgent(session.userAgent);
                            const lastSeen = new Date(session.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                            });

                            return (
                                <div key={session.id} className="flex items-start justify-between bg-[#111] border border-white/10 rounded-lg p-4 transition-colors hover:border-white/20">
                                    <div className="flex gap-4">
                                        <div className="mt-1 text-white/40">
                                            {isMobile ? <FiSmartphone size={22} /> : <FiMonitor size={22} />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <p className="text-white text-[15px] font-medium">{deviceName}</p>
                                                {session.isCurrent && (
                                                    <span className="bg-green-500/10 text-green-500 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-green-500/20 whitespace-nowrap">
                                                        Current Session
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-white/50 text-[13px] mt-1">
                                                Started {lastSeen}
                                            </p>
                                        </div>
                                    </div>
                                    {!session.isCurrent && (
                                        <button
                                            onClick={() => handleDeleteSession(session.id)}
                                            className="p-2 text-white/40 hover:text-red-500 hover:bg-red-500/10 rounded-md transition-colors border border-transparent hover:border-red-500/20"
                                            title="Revoke session"
                                        >
                                            <FiTrash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="bg-white/6 border-t border-white/20 px-6 py-4">
                    <p className="text-[13px] text-white/70">If you notice any suspicious activity, immediately revoke all other sessions and change your password.</p>
                </div>
            </div>
        </div>
    );
}
