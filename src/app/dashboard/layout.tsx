import { getDashboardData } from "@/actions/get_dashboard_data";
import DashbaordHeader from "@/components/DashbaordHeader";
import Sidebar from "@/components/Sidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
   title: "Dashboard",
   description: "Manage and deploy your applications from the Deploify dashboard.",
};

export default async function DashboardLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   const data = await getDashboardData();

   if (!data) return (
      <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black text-white p-10">
         <h1 className="text-2xl font-bold">Failed to load dashboard data. Please log in again.</h1>
      </div>
   );

   const { user, connections, projects } = data;

   return (
      <div className="flex">
         <Sidebar />

         <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-black">
            <DashbaordHeader user={user} />
            {children}
         </div>
      </div>
   );
};
