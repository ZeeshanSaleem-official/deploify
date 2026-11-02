"use server";

import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";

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
   } catch {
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
   } catch {
      return { error: "Network error" };
   }
}

export async function updateProjectDescription(projectId: string, newDescription: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/description`, {
         method: "PATCH",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         body: JSON.stringify({ description: newDescription })
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to update project description" };
      }

      revalidatePath(`/dashboard/projects/${projectId}/settings`);
      revalidatePath(`/dashboard`); 
      return { success: true };
   } catch {
      return { error: "Network error" };
   }
}

export async function toggleProjectFavorite(projectId: string, isFavorite: boolean) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/favorite`, {
         method: "PATCH",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         body: JSON.stringify({ isFavorite })
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to update project favorite status" };
      }

      revalidatePath(`/dashboard/projects`);
      revalidatePath(`/dashboard/favorites`);
      revalidatePath(`/dashboard`); 
      return { success: true };
   } catch {
      return { error: "Network error" };
   }
}

export async function deleteProject(projectId: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}`, {
         method: "DELETE",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         }
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to delete project" };
      }

      revalidatePath(`/dashboard/projects`);
      revalidatePath(`/dashboard`); 
      return { success: true };
   } catch {
      return { error: "Network error" };
   }
}

// ── Environment Variables ──

export async function getProjectEnvVars(projectId: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/envs`, {
         method: "GET",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         cache: "no-store"
      });

      if (!res.ok) {
         return { error: "Failed to fetch environment variables" };
      }
      
      const data = await res.json();
      return { success: true, envVars: data.data || [] };
   } catch {
      return { error: "Network error" };
   }
}

export async function createProjectEnvVar(projectId: string, req: { key: string; value: string; isSecret: boolean; serviceId?: string; target?: string[] }) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/envs`, {
         method: "POST",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         },
         body: JSON.stringify(req)
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to create environment variable" };
      }

      revalidatePath(`/dashboard/envs`);
      revalidatePath(`/dashboard/projects/${projectId}`);
      return { success: true };
   } catch {
      return { error: "Network error" };
   }
}

export async function deleteProjectEnvVar(projectId: string, envId: string) {
   const cookieStore = await cookies();
   const token = cookieStore.get("session")?.value;

   if (!token) return { error: "Unauthorized" };

   try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/${projectId}/envs/${envId}`, {
         method: "DELETE",
         headers: {
            "Content-Type": "application/json",
            "Cookie": `session=${token}`
         }
      });

      if (!res.ok) {
         const errorBody = await res.json();
         return { error: errorBody.message || "Failed to delete environment variable" };
      }

      revalidatePath(`/dashboard/envs`);
      revalidatePath(`/dashboard/projects/${projectId}`);
      return { success: true };
   } catch {
      return { error: "Network error" };
   }
}

// ── Custom Domains ──

export async function getServiceDomains(serviceId: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) return { error: "Unauthorized" };

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/services/${serviceId}/domains`, {
            headers: {
                "Cookie": `session=${token}`
            },
            next: { tags: [`service-domains-${serviceId}`] },
        });

        const data = await res.json();
        if (!res.ok) {
            return { error: data.error || "Failed to fetch domains" };
        }

        return { success: true, domains: data.data?.domains || [] };
    } catch {
        return { error: "Failed to fetch domains", domains: [] };
    }
}

export async function addServiceDomain(serviceId: string, payload: { domain: string, isWwwRedirect: boolean }) {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) return { error: "Unauthorized" };

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/services/${serviceId}/domains`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Cookie": `session=${token}`
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok) {
            return { error: data.error || "Failed to add domain" };
        }

        revalidateTag(`service-domains-${serviceId}`);
        return { success: true, domain: data.data?.domain };
    } catch {
        return { error: "Failed to add domain" };
    }
}

export async function verifyServiceDomain(serviceId: string, domainId: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) return { error: "Unauthorized" };

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/services/${serviceId}/domains/${domainId}/verify`, {
            method: "POST",
            headers: {
                "Cookie": `session=${token}`
            }
        });

        const data = await res.json();
        if (!res.ok) {
            return { error: data.error || "Failed to verify domain" };
        }

        revalidateTag(`service-domains-${serviceId}`);
        return { success: true, domain: data.data?.domain };
    } catch {
        return { error: "Failed to verify domain" };
    }
}


export async function deleteServiceDomain(serviceId: string, domainId: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) return { error: "Unauthorized" };

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/projects/services/${serviceId}/domains/${domainId}`, {
            method: "DELETE",
            headers: {
                "Cookie": `session=${token}`
            },
        });

        if (!res.ok) {
            const data = await res.json();
            return { error: data.error || "Failed to delete domain" };
        }

        revalidateTag(`service-domains-${serviceId}`);
        return { success: true };
    } catch {
        return { error: "Failed to delete domain" };
    }
}
