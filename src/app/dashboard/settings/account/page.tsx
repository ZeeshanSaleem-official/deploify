"use client";

import React, { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "@/lib/axios";
import { AxiosError } from "axios";
import { FiInfo, FiLoader, FiLogOut } from "react-icons/fi";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateFullNameSchema, updatePasswordSchema, type IUpdateFullName, type IUpdatePassword } from "@/zod/settings.zod";
import { useConfirmAction } from "@/zustand/confirm-action.store";
import { useAuthStore } from "@/zustand/auth.store";
import { FiCamera } from "react-icons/fi";

export default function AccountSettingsPage() {
    const router = useRouter();
    const confirmAction = useConfirmAction();
    const user = useAuthStore((s) => s.user) as { fullName?: string; avatarUrl?: { String?: string; Valid?: boolean } } | null;
    const setUser = useAuthStore((s) => s.setUser);

    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const handleAvatarUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Client-side size check (2MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error("File too large. Maximum size is 5MB.");
            return;
        }

        // Optimistic preview
        const previewUrl = URL.createObjectURL(file);
        setAvatarPreview(previewUrl);
        setIsUploadingAvatar(true);

        try {
            const formData = new FormData();
            formData.append("avatar", file);

            const { data } = await axios.patch("/users/me/avatar", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            // Update the user in auth store with the new avatar URL
            if (user && data?.data) {
                setUser({ ...user, avatarUrl: data.data.avatarUrl });
            }

            toast.success("Avatar updated successfully!");
        } catch (error: unknown) {
            // Revert preview on failure
            setAvatarPreview(null);
            const message =
                error instanceof AxiosError
                    ? error.response?.data?.message || error.response?.data?.error
                    : undefined;
            toast.error(message || "Failed to upload avatar. Please try again.");
        } finally {
            setIsUploadingAvatar(false);
            URL.revokeObjectURL(previewUrl);
            // Reset file input so re-selecting the same file triggers onChange
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    }, [user, setUser]);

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

    const handleLogoutAllDevices = useCallback(() => {
        confirmAction({
            title: "Log Out of All Devices",
            description: "This will immediately end your session on all active devices. You will need to log in again.",
            confirmLabel: "Log Out All",
            cancelLabel: "Cancel",
            variant: "warning",
            onConfirm: async () => {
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
            }
        });
    }, [router, confirmAction]);

    const handleDeleteAccount = useCallback(() => {
        confirmAction({
            title: "Delete Account",
            description: "Are you ABSOLUTELY sure you want to delete your account? This action cannot be undone and all your projects and active domains will be permanently destroyed.",
            confirmLabel: "Delete Account",
            cancelLabel: "Cancel",
            variant: "danger",
            onConfirm: async () => {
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
            }
        });
    }, [router, confirmAction]);

    return (
        <div className="px-10">
            {/* Full Name */}
            <form onSubmit={handleSubmitName(handleUpdateFullName)} className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Full Name</h3>
                    <p className="text-[14px] text-white/70 mb-6 max-w-2xl">
                        This is your visible name within Deploify. For example, your first and last name.
                    </p>
                    <div>
                        <input
                            type="text"
                            placeholder="John Doe"
                            className={`w-full max-w-md px-3 py-2 bg-black border ${errorsName.fullName ? "border-red-500" : "border-white/20"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                            {...registerName("fullName")}
                        />
                        {errorsName.fullName && (
                            <p className="text-red-500 text-xs mt-1.5">{errorsName.fullName.message}</p>
                        )}
                    </div>
                </div>
                <div className="bg-white/6 border-t border-white/20 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/70">Please use 32 characters at maximum.</p>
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

            {/* Avatar */}
            <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6 flex justify-between items-start">
                    <div>
                        <h3 className="text-[20px] font-semibold text-white mb-2">Avatar</h3>
                        <p className="text-[14px] text-white/70 mb-6 max-w-2xl">
                            This is your avatar. Click on the avatar to upload a custom one from your files.
                        </p>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={handleAvatarUpload}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingAvatar}
                        className="w-16 h-16 rounded-full border border-white/20 bg-[#111] hover:bg-[#222] transition-colors flex items-center justify-center text-white text-xl font-bold overflow-hidden cursor-pointer shrink-0 group relative disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {avatarPreview || (user?.avatarUrl?.Valid && user?.avatarUrl?.String) ? (
                            <>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={avatarPreview || user?.avatarUrl?.String}
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            </>
                        ) : (
                            <span>{user?.fullName?.charAt(0)?.toUpperCase() || "?"}</span>
                        )}
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            {isUploadingAvatar ? (
                                <FiLoader className="animate-spin" size={16} />
                            ) : (
                                <FiCamera size={16} />
                            )}
                        </div>
                    </button>
                </div>
                <div className="bg-white/6 border-t border-white/20 px-6 py-4">
                    <p className="text-[13px] text-white/70">An avatar is optional but strongly recommended.</p>
                </div>
            </div>

            {/* Password */}
            <form onSubmit={handleSubmitPassword(handleUpdatePassword)} className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Password</h3>
                    <p className="text-[14px] text-white/70 mb-6 max-w-2xl">
                        Update your current password, or set a new one if you connected via OAuth.
                    </p>

                    <div className="space-y-5 max-w-md">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">Current Password</label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 bg-black border ${errorsPassword.currentPassword ? "border-red-500" : "border-white/20"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                                {...registerPassword("currentPassword")}
                            />
                            {errorsPassword.currentPassword && (
                                <p className="text-red-500 text-xs mt-1.5">{errorsPassword.currentPassword.message}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                New Password <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 bg-black border ${errorsPassword.newPassword ? "border-red-500" : "border-white/20"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                                {...registerPassword("newPassword")}
                            />
                            {errorsPassword.newPassword && (
                                <p className="text-red-500 text-xs mt-1.5">{errorsPassword.newPassword.message}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                Confirm New Password <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="password"
                                className={`w-full px-3 py-2 bg-black border ${errorsPassword.confirmPassword ? "border-red-500" : "border-white/20"} rounded-md text-[14px] text-white focus:outline-none focus:border-white/30 transition-colors`}
                                {...registerPassword("confirmPassword")}
                            />
                            {errorsPassword.confirmPassword && (
                                <p className="text-red-500 text-xs mt-1.5">{errorsPassword.confirmPassword.message}</p>
                            )}
                        </div>
                    </div>
                </div>
                <div className="bg-white/6 border-t border-white/20 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/70">Use a strong password to protect your account.</p>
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
            <div className="border border-white/20 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Sessions</h3>
                    <p className="text-[14px] text-white/70 max-w-2xl">
                        Manage your active sessions. You can log out of your current session or revoke all sessions across all devices.
                    </p>
                </div>

                <div className="bg-white/6 border-t border-white/20 px-6 py-4 flex items-center justify-between">
                    <div className="w-full justify-end flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="px-4 py-2 bg-[#111] border border-white/20 text-white text-[13px] font-medium rounded-md hover:bg-[#222] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
                        >
                            {isLoggingOut ?
                                <>
                                    <FiLoader className="animate-spin" />
                                    Logging out...
                                </>
                                :
                                <>
                                    <FiLogOut />
                                    Log Out
                                </>
                            }
                        </button>
                        <button
                            onClick={handleLogoutAllDevices}
                            disabled={isLoggingOutAll}
                            className="px-4 py-1.5 bg-red-600/10 text-red-500 border border-red-900 text-[13px] font-medium rounded-md hover:bg-red-600/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <FiLogOut />
                            Log Out of All Devices
                        </button>
                    </div>
                </div>
            </div>

            {/* Delete Account */}
            <div className="border border-red-900 rounded-xl bg-black overflow-hidden mb-8">
                <div className="p-6">
                    <h3 className="text-[20px] font-semibold text-white mb-2">Delete Account</h3>
                    <p className="text-[14px] text-white/80 mb-6 max-w-2xl">
                        Permanently remove your Personal Account and all of its contents from the Deploify platform. This action is not reversible, please continue with caution.
                    </p>

                    <div className="bg-[#111] border border-white/20 rounded-md p-4 flex items-start gap-3 max-w-3xl">
                        <FiInfo className="w-5 h-5 text-white/80 mt-0.5 shrink-0" />
                        <p className="text-[13px] text-white/70 leading-relaxed">
                            You cannot recover your account once it is deleted. All your projects, deployments, active domains, and settings will be permanently destroyed immediately.
                        </p>
                    </div>
                </div>
                <div className="bg-white/6 border-t border-red-900 px-6 py-4 flex items-center justify-between">
                    <p className="text-[13px] text-white/70">Proceed with extreme caution.</p>
                    <button
                        onClick={handleDeleteAccount}
                        disabled={isDeleting}
                        className="px-4 py-1.5 bg-red-600/10 text-red-500 border border-red-900 text-[13px] font-medium rounded-md hover:bg-red-600/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        Delete Account
                    </button>
                </div>
            </div>

        </div>
    );
}
