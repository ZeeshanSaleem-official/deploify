import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import * as jose from "jose"

// Define your route types
const protectedRoutes = ["/dashboard", "/new-project"]
const authRoutes = ["/login", "/register"]

export async function middleware(request: NextRequest) {
   const path = request.nextUrl.pathname

   // Check what kind of route the user is trying to visit
   const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route))
   const isAuthRoute = authRoutes.some((route) => path.startsWith(route))

   const cookie = request.cookies.get("session")?.value

   // 1. If it's a protected route and they have NO cookie, redirect to login
   if (isProtectedRoute && !cookie) {
      return NextResponse.redirect(new URL("/login", request.url))
   }

   // 2. If it's an auth route (like /login) and they DO have a cookie, redirect them to dashboard
   if (isAuthRoute && cookie) {
      return NextResponse.redirect(new URL("/dashboard", request.url)) // Or wherever your main protected page is
   }

   // 3. If they have no cookie and are on a public route, let them proceed normally
   if (!cookie) {
      return NextResponse.next()
   }

   try {
      // 4. Token validation logic (Same as before)
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) throw new Error("JWT_SECRET is not defined");

      const secret = new TextEncoder().encode(jwtSecret);
      const { payload } = await jose.jwtVerify(cookie, secret)

      const now = Math.floor(Date.now() / 1000)

      if ((payload.accessTokenExp as number) < now) {
         // Refresh logic
         const refreshResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/refresh`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               "Cookie": `session=${cookie}`
            }
         })

         if (refreshResponse.ok) {
            const newCookieHeader = refreshResponse.headers.get("set-cookie")
            const response = NextResponse.next()
            if (newCookieHeader) {
               response.headers.set("set-cookie", newCookieHeader)
            }
            return response
         } else {
            // Refresh failed. If on a protected route, boot them to login
            if (isProtectedRoute) {
               const response = NextResponse.redirect(new URL("/login", request.url))
               response.cookies.delete("session")
               return response
            }
            // If on a public route, just delete the dead cookie and let them proceed
            const response = NextResponse.next()
            response.cookies.delete("session")
            return response
         }
      }

      return NextResponse.next()
   } catch {
      // Token is invalid/tampered. 
      if (isProtectedRoute) {
         const response = NextResponse.redirect(new URL("/login", request.url))
         response.cookies.delete("session")
         return response
      }

      const response = NextResponse.next()
      response.cookies.delete("session")
      return response
   }
}

// Update the matcher to run on EVERYTHING except static files, api routes, and next internals
export const config = {
   matcher: [
      /*
       * Match all request paths except for the ones starting with:
       * - api (API routes)
       * - _next/static (static files)
       * - _next/image (image optimization files)
       * - favicon.ico, sitemap.xml, robots.txt (metadata files)
       */
      '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
   ],
}
