"use server";

import { cookies } from "next/headers";
import { cache } from "react";
import { Project, UserData } from "@/types";
import { getServerBackendUrl } from "@/config/env";

const fetchDashboardData = cache(async () => {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return null;

   try {
      const res = await fetch(`${getServerBackendUrl()}/api/v1/users/me/dashboard`, {
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         cache: "no-store"
      });

      if (!res.ok) return null;
      const json = await res.json();
      return json.data;
   } catch {
      return null;
   }
});

export const getUser = async (): Promise<UserData | null> => {
   const data = await fetchDashboardData();
   if (!data) return null;

   return {
      user: data.user,
      connections: data.connections || []
   };
};

export const getUserAllProjects = async (): Promise<Project[] | null> => {
   const data = await fetchDashboardData();
   if (!data) return null;

   return data.projects || [];
};
