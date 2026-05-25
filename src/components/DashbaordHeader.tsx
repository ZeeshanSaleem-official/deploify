import NotificationBell from "./NotificationBell";
import PageIndicator from "./PageIndicator";
import UserDropdown from "./UserDropdown";

export default function DashbaordHeader({ user }: { user?: any }) {
    return (
        <header className="mb-6 pt-5 pb-3 px-6 border-b border-white/15 flex justify-between items-center">

            <div>
                <PageIndicator />
            </div>

            <div className="flex items-center gap-4">
                <NotificationBell />
                <UserDropdown user={user} />
            </div>

        </header>
    );
}
