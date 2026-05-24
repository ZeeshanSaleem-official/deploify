import Link from "next/link";
import {
    FiSearch, FiGrid, FiBox, FiList,
    FiTerminal, FiLayout, FiDatabase
} from "react-icons/fi";

export default function Sidebar() {
    return (
        <aside className="w-[250px] shrink-0 h-screen bg-black border-r border-white/10 hidden md:flex flex-col sticky top-0">

            <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
                {/* Search */}
                <div className="relative mb-5">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-[15px]" />
                    <input
                        type="text"
                        placeholder="Find..."
                        className="w-full pl-9 pr-8 py-2 bg-[#0a0a0a] border border-white/10 rounded-md text-[13px] outline-none focus:border-white/30 transition-colors placeholder:text-white/40 text-white"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center bg-transparent border border-white/20 rounded-[4px] text-[10px] font-bold text-white/50">
                        F
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="space-y-0.5">
                    <NavItem icon={<FiGrid size={17} />} label="Overview" href="/dashboard" active />
                    <NavItem icon={<FiGrid size={17} />} label="Projects" href="/dashboard/projects" />
                    <NavItem icon={<FiBox size={17} />} label="Deployments" href="/dashboard/deployments" />
                    <NavItem icon={<FiList size={17} />} label="Logs" href="/dashboard/logs" />
                    <NavItem icon={<FiTerminal size={17} />} label="Environment Variables" href="/dashboard/envs" />
                    <NavItem icon={<FiLayout size={17} />} label="Domains" href="/dashboard/domains" />
                    <NavItem icon={<FiDatabase size={17} />} label="Storage" href="/dashboard/storage" />
                </nav>

                <div className="h-px bg-white/10 my-4 mx-2"></div>

                <nav className="space-y-0.5 pb-6">
                    <NavItem icon={<FiDatabase size={17} />} label="Support" href="/dashboard/support" />
                    <NavItem icon={<FiDatabase size={17} />} label="Settings" href="/dashboard/settings" />
                </nav>
            </div>
        </aside>
    );
}

function NavItem({
    icon,
    label,
    href = "#",
    active = false
}: {
    icon: React.ReactNode,
    label: string,
    href?: string,
    active?: boolean
}) {
    return (
        <Link href={href}
            className={`flex items-center gap-3.5 px-3 py-2.5 rounded-md cursor-pointer transition-colors ${active
                ? 'bg-[#1a1a1a] text-white'
                : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}>
            <span className={`${active ? 'text-white/90' : 'text-white/50'} flex items-center justify-center`}>
                {icon}
            </span>
            <span className="text-[14px] font-medium">{label}</span>
        </Link>
    );
}
