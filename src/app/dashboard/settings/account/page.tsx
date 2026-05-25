"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "@/lib/axios";
import { AxiosError } from "axios";
import { FiInfo, FiLoader } from "react-icons/fi";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateFullNameSchema, updatePasswordSchema, type IUpdateFullName, type IUpdatePassword } from "@/zod/settings.zod";

export default function AccountSettingsPage() {
    const router = useRouter();

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const {
        register: registerName,
        handleSubmit: handleSubmitName,
        formState: { errors: errorsName, isSubmitting: isSubmittingName }
    } = useForm<IUpdateFullName>({
        resolver: zodResolver(updateFullNameSchema),
        mode: "onTouched",
    });

    const {
        register: registerPassword,
        handleSubmit: handleSubmitPassword,
        reset: resetPassword,
        formState: { errors: errorsPassword, isSubmitting: isSubmittingPassword }
    } = useForm<IUpdatePassword>({
        resolver: zodResolver(updatePasswordSchema),
        mode: "onTouched",
    });

    const handleUpdateFullName = useCallback(async (data: IUpdateFullName) => {
        try {
            await axios.patch("/users/me/full-name", data);
            toast.success("Full name updated successfully!");
        } catch (error: unknown) {
            const message =
                error instanceof AxiosError
                    ? error.response?.data?.message || error.response?.data?.error
                    : undefined;
            toast.error(message || "Failed to update full name. Please try again.");
        }
    }, []);

    const handleUpdatePassword = useCallback(async (data: IUpdatePassword) => {
        try {
            await axios.patch("/users/me/password", data);
            toast.success("Password updated successfully. You have been logged out of all devices.");
            resetPassword();
            setTimeout(() => router.push("/login"), 1500);
        } catch (error: unknown) {
            const message =
                error instanceof AxiosError
                    ? error.response?.data?.message || error.response?.data?.error
                    : undefined;
            toast.error(message || "Failed to update password. Please try again.");
        }
    }, [router, resetPassword]);

    const handleLogout = useCallback(async () => {
        setIsLoggingOut(true);
        try {
            await axios.get("/auth/logout");
            router.push("/login");
        } catch (error: unknown) {
            const message =
                error instanceof AxiosError
                    ? error.response?.data?.message || error.response?.data?.error
                    : undefined;
            toast.error(message || "Failed to logout. Please try again.");
            setIsLoggingOut(false);
        }
    }, [router]);

    const handleLogoutAllDevices = useCallback(async () => {
        setIsLoggingOutAll(true);
        try {
            await axios.get("/auth/logout-all-devices");
            router.push("/login");
        } catch (error: unknown) {
            const message =
                error instanceof AxiosError
                    ? error.response?.data?.message || error.response?.data?.error
                    : undefined;
            toast.error(message || "Failed to logout of all devices. Please try again.");
            setIsLoggingOutAll(false);
        }
    }, [router]);

    const handleDeleteAccount = useCallback(async () => {
        if (!confirm("Are you ABSOLUTELY sure you want to delete your account? This action cannot be undone.")) return;
        setIsDeleting(true);
        try {
            await axios.delete("/users/me");
            router.push("/login");
        } catch (error: unknown) {
            const message =
                error instanceof AxiosError
                    ? error.response?.data?.message || error.response?.data?.error
                    : undefined;
            toast.error(message || "Failed to delete account. Please try again.");
            setIsDeleting(false);
        }
    }, [router]);

    return (
        <div className="max-w-4xl mx-auto py-8 px-6">
            <h1 className="text-[28px] font-bold text-white mb-8 tracking-tight">Account Settings</h1>

            {/* Full Name */}
            <form onSubmit={handleSubmitName(handleUpdateFullName)} className="border border-white/10 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Full Name</h3>
                    <p className="text-[14px] text-white/50 mb-6 max-w-2xl">
                        This is your visible name within Deploify. For example, your first and last name.
                    </p>
                    <div>
                        <input
                            type="text"
                            placeholder="John Doe"
                            className={`w-full max-w-md px-3 py-2 bg-black border ${errorsName.fullName ? "border-red-500" : "border-white/10"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                            {...registerName("fullName")}
                        />
                        {errorsName.fullName && (
                            <p className="text-red-500 text-xs mt-1.5">{errorsName.fullName.message}</p>
                        )}
                    </div>
                </div>
                <div className="bg-[#0a0a0a] border-t border-white/10 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/50">Please use 32 characters at maximum.</p>
                    <button 
                        type="submit"
                        disabled={isSubmittingName}
                        className="px-4 py-1.5 bg-white text-black text-[13px] font-medium rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isSubmittingName && <FiLoader className="animate-spin" />}
                        Save
                    </button>
                </div>
            </form>

            {/* Avatar (Skipped Logic for Now) */}
            <div className="border border-white/10 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6 flex justify-between items-start">
                    <div>
                        <h3 className="text-[20px] font-semibold text-white mb-2">Avatar</h3>
                        <p className="text-[14px] text-white/50 mb-6 max-w-2xl">
                            This is your avatar. Click on the avatar to upload a custom one from your files.
                        </p>
                    </div>
                    <button className="w-16 h-16 rounded-full border border-white/10 bg-[#111] hover:bg-[#222] transition-colors flex items-center justify-center text-white text-xl font-bold overflow-hidden cursor-pointer shrink-0 group relative">
                        <span>J</span>
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[10px] uppercase tracking-wider font-semibold">Edit</span>
                        </div>
                    </button>
                </div>
                <div className="bg-[#0a0a0a] border-t border-white/10 px-6 py-4">
                    <p className="text-[13px] text-white/50">An avatar is optional but strongly recommended.</p>
                </div>
            </div>

            {/* Password */}
            <form onSubmit={handleSubmitPassword(handleUpdatePassword)} className="border border-white/10 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Password</h3>
                    <p className="text-[14px] text-white/50 mb-6 max-w-2xl">
                        Update your password to keep your account secure. If you connected via OAuth, you can set a password here.
                    </p>

                    <div className="space-y-5 max-w-md">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">Current Password</label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 bg-black border ${errorsPassword.currentPassword ? "border-red-500" : "border-white/10"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                                {...registerPassword("currentPassword")}
                            />
                            {errorsPassword.currentPassword && (
                                <p className="text-red-500 text-xs mt-1.5">{errorsPassword.currentPassword.message}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">New Password</label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 bg-black border ${errorsPassword.newPassword ? "border-red-500" : "border-white/10"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                                {...registerPassword("newPassword")}
                            />
                            {errorsPassword.newPassword && (
                                <p className="text-red-500 text-xs mt-1.5">{errorsPassword.newPassword.message}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">Confirm New Password</label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 bg-black border ${errorsPassword.confirmPassword ? "border-red-500" : "border-white/10"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                                {...registerPassword("confirmPassword")}
                            />
                            {errorsPassword.confirmPassword && (
                                <p className="text-red-500 text-xs mt-1.5">{errorsPassword.confirmPassword.message}</p>
                            )}
                        </div>
                    </div>
                </div>
                <div className="bg-[#0a0a0a] border-t border-white/10 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/50">Use a strong password to protect your account.</p>
                    <button 
                        type="submit"
                        disabled={isSubmittingPassword}
                        className="px-4 py-1.5 bg-white text-black text-[13px] font-medium rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isSubmittingPassword && <FiLoader className="animate-spin" />}
                        Save
                    </button>
                </div>
            </form>

            {/* Sessions / Logout */}
            <div className="border border-white/10 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Sessions</h3>
                    <p className="text-[14px] text-white/50 mb-6 max-w-2xl">
                        Manage your active sessions. You can log out of your current session or revoke all sessions across all devices.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button 
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="px-4 py-2 bg-[#111] border border-white/10 text-white text-[13px] font-medium rounded-md hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
                        >
                            {isLoggingOut && <FiLoader className="animate-spin" />}
                            Log Out
                        </button>
                        <button 
                            onClick={handleLogoutAllDevices}
                            disabled={isLoggingOutAll}
                            className="px-4 py-2 bg-[#111] border border-white/10 text-white text-[13px] font-medium rounded-md hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
                        >
                            {isLoggingOutAll && <FiLoader className="animate-spin" />}
                            Log Out of All Devices
                        </button>
                    </div>
                </div>
            </div>

            {/* Delete Account */}
            <div className="border border-red-900/30 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Delete Account</h3>
                    <p className="text-[14px] text-white/50 mb-6 max-w-2xl">
                        Permanently remove your Personal Account and all of its contents from the Deploify platform. This action is not reversible — please continue with caution.
                    </p>

                    <div className="bg-[#111] border border-white/10 rounded-md p-4 flex items-start gap-3 max-w-3xl">
                        <FiInfo className="w-5 h-5 text-white/50 mt-0.5 shrink-0" />
                        <p className="text-[13px] text-white/70 leading-relaxed">
                            You cannot recover your account once it is deleted. All your projects, deployments, active domains, and settings will be permanently destroyed immediately.
                        </p>
                    </div>
                </div>
                <div className="bg-[#0a0a0a] border-t border-red-900/30 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/50">Proceed with extreme caution.</p>
                    <button 
                        onClick={handleDeleteAccount}
                        disabled={isDeleting}
                        className="px-4 py-1.5 bg-red-600/10 text-red-500 border border-red-600/20 text-[13px] font-medium rounded-md hover:bg-red-600/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isDeleting && <FiLoader className="animate-spin" />}
                        Delete Account
                    </button>
                </div>
            </div>

        </div>
    );
}
