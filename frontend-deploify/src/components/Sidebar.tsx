import {
    FiGrid, FiBox, FiList,
    FiTerminal, FiGlobe, FiDatabase,
    FiHome, FiLifeBuoy, FiSettings,
    FiStar
} from "react-icons/fi";
import NavItem from "./NavItem";
import SidebarSearch from "./SidebarSearch";

const mainNavItems = [
    { icon: <FiHome size={17} />, label: "Overview", href: "/dashboard" },
    { icon: <FiGrid size={17} />, label: "Projects", href: "/dashboard/projects" },
    { icon: <FiStar size={17} />, label: "Favorites", href: "/dashboard/favorites" },
    { icon: <FiBox size={17} />, label: "Deployments", href: "/dashboard/deployments" },
    { icon: <FiList size={17} />, label: "Logs", href: "/dashboard/logs" },
    { icon: <FiTerminal size={17} />, label: "Environment Variables", href: "/dashboard/envs" },
    { icon: <FiGlobe size={17} />, label: "Domains", href: "/dashboard/domains" },
    { icon: <FiDatabase size={17} />, label: "Storage", href: "/dashboard/storage" },
];

const bottomNavItems = [
    { icon: <FiLifeBuoy size={17} />, label: "Support", href: "/dashboard/support" },
    { icon: <FiSettings size={17} />, label: "Settings", href: "/dashboard/settings" },
];

const renderSettingsLabel = (sub: string) => (
    <span className="flex items-center gap-1.5">
        <span className="text-white/60">Settings</span>
        <span className="text-white/90 text-[10px] mt-px">❯</span>
        <span className="text-white/90">{sub}</span>
    </span>
);

const searchOnlyItems = [
    { icon: <FiSettings size={17} />, label: "Settings > General", labelNode: renderSettingsLabel("General"), href: "/dashboard/settings/general" },
    { icon: <FiSettings size={17} />, label: "Settings > Billing", labelNode: renderSettingsLabel("Billing"), href: "/dashboard/settings/billing" },
    { icon: <FiSettings size={17} />, label: "Settings > Build and Deployments", labelNode: renderSettingsLabel("Build and Deployments"), href: "/dashboard/settings/build-deployments" },
    { icon: <FiSettings size={17} />, label: "Settings > Invoices", labelNode: renderSettingsLabel("Invoices"), href: "/dashboard/settings/invoices" },
    { icon: <FiSettings size={17} />, label: "Settings > Activity", labelNode: renderSettingsLabel("Activity"), href: "/dashboard/settings/activity" },
    { icon: <FiSettings size={17} />, label: "Settings > Account", labelNode: renderSettingsLabel("Account"), href: "/dashboard/settings/account" },
];

const allNavItems = [...mainNavItems, ...bottomNavItems, ...searchOnlyItems];

export default function Sidebar() {
    return (
        <aside className="w-[250px] shrink-0 h-screen bg-black border-r border-white/10 hidden md:flex flex-col sticky top-0">

            <div className="px-3 pt-4">
                {/* Search */}
                <SidebarSearch items={allNavItems} />
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-4 custom-scrollbar">
                {/* Nav Links */}
                <nav className="space-y-0.5">
                    {mainNavItems.map((item, index) => (
                        <NavItem key={index} icon={item.icon} label={item.label} href={item.href} />
                    ))}
                </nav>

                <div className="h-px bg-white/10 my-4 mx-2"></div>

                <nav className="space-y-0.5 pb-6">
                    {bottomNavItems.map((item, index) => (
                        <NavItem key={index} icon={item.icon} label={item.label} href={item.href} />
                    ))}
                </nav>
            </div>
        </aside>
    );
}


