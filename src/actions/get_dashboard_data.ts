import { cookies } from "next/headers";
import { cache } from "react";

export const getDashboardData = cache(async () => {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return null;

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users/me/dashboard`, {
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         cache: "no-store"
      });

      if (!res.ok) return null;
      const json = await res.json();
      return json.data; // { user: {email, fullName, avatarUrl}, connections: [], projects: [] }
   } catch {
      return null;
   }
});
