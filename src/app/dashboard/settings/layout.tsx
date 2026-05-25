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
        <div className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8">
            <SettingsNav />
            {children}
        </div>
    );
}
