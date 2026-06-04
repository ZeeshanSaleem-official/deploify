"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo, type ComponentType } from "react";
import { FiSettings, FiUser, FiActivity, FiCreditCard, FiBox, FiFileText, FiBell, FiLink, FiClock } from "react-icons/fi";

interface NavItem {
    name: string;
    href: string;
    icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
}

const NAV_ITEMS: readonly NavItem[] = [
    { name: "Account", href: "/dashboard/settings/account", icon: FiUser },
    { name: "Sessions", href: "/dashboard/settings/sessions", icon: FiClock },
    { name: "OAuth Accounts", href: "/dashboard/settings/oauth-accounts", icon: FiLink },
    { name: "Activity", href: "/dashboard/settings/activity", icon: FiActivity },
    { name: "Billing", href: "/dashboard/settings/billing", icon: FiCreditCard },
    { name: "Build & Deploy", href: "/dashboard/settings/build-and-deployments", icon: FiBox },
    { name: "Invoices", href: "/dashboard/settings/invoices", icon: FiFileText },
    { name: "Notifications", href: "/dashboard/settings/notifications", icon: FiBell },
] as const;

/* memoized nav link (skips re-render unless isActive changes) */
const NavLink = memo(function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
    const Icon = item.icon;

    return (
        <Link
            href={item.href}
            prefetch={true}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-200 whitespace-nowrap ${isActive
                ? "bg-white/10 text-white"
                : "text-white/40 hover:text-white/70 hover:bg-white/5"
                }`}
        >
            <Icon size={16} aria-hidden={true} />
            <span>{item.name}</span>
        </Link>
    );
});

/* main nav component */
export function SettingsNav() {
    const pathname = usePathname();

    return (
        <nav aria-label="Settings" className="flex justify-center pb-6">
            <div role="tablist" className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
                {NAV_ITEMS.map((item) => (
                    <NavLink
                        key={item.href}
                        item={item}
                        isActive={pathname === item.href || pathname?.startsWith(`${item.href}/`) || false}
                    />
                ))}
            </div>
        </nav>
    );
}
