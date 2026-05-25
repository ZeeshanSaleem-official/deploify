"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
    { name: "General", href: "/dashboard/settings/general" },
    { name: "Account", href: "/dashboard/settings/account" },
    { name: "Activity", href: "/dashboard/settings/activity" },
    { name: "Billing", href: "/dashboard/settings/billing" },
    { name: "Build & Deployments", href: "/dashboard/settings/build-and-deployments" },
    { name: "Invoices", href: "/dashboard/settings/invoices" },
    { name: "Notifications", href: "/dashboard/settings/notifications" },
];

export function SettingsNav() {
    const pathname = usePathname();

    return (
        <nav className="flex items-center space-x-1 mb-8 overflow-x-auto border-b border-border pb-px pt-2 scrollbar-hide text-white">
            {navItems.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2 ${isActive
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                            }`}
                    >
                        {item.name}
                    </Link>
                );
            })}
        </nav>
    );
}
