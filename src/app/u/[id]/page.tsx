import DashboardHeader from "@/components/DashboardHeader";
import DashboardWelcome from "@/components/DashboardWelcome";

async function getUser(id: string) {
   const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/users/${id}`, {
      cache: "no-store",
   });
   if (!res.ok) return null;
   const data = await res.json();
   return data.data; // Matches backend res.JSON format
}

export default async function Dashboard({ params }: { params: { id: string } }) {
   const { id } = await params;
   const user = await getUser(id);

   if (!user) return (
      <div className="text-white">
         <h1>User not found</h1>
      </div>
   );

   return (
      <div className="min-h-screen bg-black text-white">
         <DashboardHeader user={user} />

         {/* ---- Main content ---- */}
         <main className="p-6">
            <DashboardWelcome user={user} />

            {/* You can add server-rendered content like project lists here */}
         </main>
      </div>
   );
}