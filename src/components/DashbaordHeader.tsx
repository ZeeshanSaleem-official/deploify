import NotificationBell from "./NotificationBell";
import UserDropdown from "./UserDropdown";
import { User } from "@/types";

export default function DashbaordHeader({ user }: { user?: User }) {
    return (
        <header className="mb-6 pt-5 pb-3 px-6 border-b border-white/15 flex justify-between items-center">

            <div className="text-white">
                <h1 className="font-bold">{user?.fullName}&apos;s Dashboard</h1>
            </div>

            <div className="flex items-center gap-4">
                <NotificationBell />
                <UserDropdown user={user} />
            </div>

        </header>
    );
}
