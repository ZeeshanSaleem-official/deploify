import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Settings",
    description: "Manage and deploy your applications from the Deploify dashboard.",
};

import { SettingsNav } from "./settings-nav";

export default async function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white">
            <main className="px-6 py-8 max-w-7xl mx-auto w-full">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight mb-2">Settings</h2>
                        <p className="text-white/50">Manage your account, billing, and team preferences.</p>
                    </div>
                </div>
                <SettingsNav />
                {children}
            </main>
        </div>
    );
}
