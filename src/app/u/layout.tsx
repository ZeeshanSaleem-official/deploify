import type { Metadata } from "next";


export const metadata: Metadata = {
   title: "Dashboard",
   description: "Manage and deploy your applications from the Deploify dashboard.",
};

export default function DashboardLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return <>{children}</>;
}
