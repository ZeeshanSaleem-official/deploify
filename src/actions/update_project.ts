"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function updateProjectName(projectId: string, newName: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/name`, {
         method: "PATCH",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         body: JSON.stringify({ name: newName })
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to update project name" };
      }

      revalidatePath(`/dashboard/projects/${projectId}/settings`);
      revalidatePath(`/dashboard`); 
      return { success: true };
   } catch (e) {
      return { error: "Network error" };
   }
}

export async function updateProjectSlug(projectId: string, newSlug: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/slug`, {
         method: "PATCH",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         body: JSON.stringify({ slug: newSlug })
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to update project slug" };
      }

      revalidatePath(`/dashboard/projects/${projectId}/settings`);
      revalidatePath(`/dashboard`); 
      return { success: true };
   } catch (e) {
      return { error: "Network error" };
   }
}
