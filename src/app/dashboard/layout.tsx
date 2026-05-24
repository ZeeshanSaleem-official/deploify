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
   return (
      <div className="flex">
         <Sidebar />
         {children}
      </div>
   );
};
