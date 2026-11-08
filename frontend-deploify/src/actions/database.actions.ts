"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getServerBackendUrl } from "@/config/env";

export async function provisionDatabase(data: { engine: string, name: string, password: string }) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${getServerBackendUrl()}/api/v1/user-databases`, {
         method: "POST",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         body: JSON.stringify(data)
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to provision database" };
      }

      const body = await res.json();
      revalidatePath(`/dashboard/storage`);
      return { success: true, data: body.data };
   } catch {
      return { error: "Network error while provisioning database" };
   }
}

export async function getUserDatabases() {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${getServerBackendUrl()}/api/v1/user-databases`, {
         method: "GET",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         }
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to fetch databases" };
      }

      const body = await res.json();
      return { success: true, data: body.data };
   } catch {
      return { error: "Network error while fetching databases" };
   }
}

export async function deleteUserDatabase(id: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${getServerBackendUrl()}/api/v1/user-databases/${id}`, {
         method: "DELETE",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         }
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to delete database" };
      }

      revalidatePath(`/dashboard/storage`);
      return { success: true };
   } catch {
      return { error: "Network error while deleting database" };
   }
}
