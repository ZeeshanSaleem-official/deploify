import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import * as jose from "jose"

export async function middleware(request: NextRequest) {
   // 1. Get the session cookie
   const cookie = request.cookies.get("session")?.value

   // If no cookie exists, let them proceed (they are logged out)
   if (!cookie) return NextResponse.next()

   try {
      // 2. Decode the cookie locally to check the access token expiry
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
         throw new Error("JWT_SECRET is not defined");
      }
      const secret = new TextEncoder().encode(jwtSecret);
      const { payload } = await jose.jwtVerify(cookie, secret)

      const now = Math.floor(Date.now() / 1000)

      // 3. Is the access token expired?
      if ((payload.accessTokenExp as number) < now) {

         // 4. It"s expired! Call your Go backend to refresh it.
         // Your Go backend should verify the refreshToken and return a NEW signed session cookie.
         const refreshResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/refresh`, {
            method: "POST",
            headers: {
               "Content-Type": "application/json",
               "Cookie": `session=${cookie}` // Send the old cookie so Go can read the refreshToken
            }
         })

         if (refreshResponse.ok) {
            // 5. Grab the new cookie Go sent back
            const newCookieHeader = refreshResponse.headers.get("set-cookie")

            // 6. Apply it to the user"s browser silently and continue
            const response = NextResponse.next()
            if (newCookieHeader) {
               response.headers.set("set-cookie", newCookieHeader)
            }
            return response
         } else {
            // Refresh failed (e.g., Refresh Token is dead). Force logout.
            const response = NextResponse.redirect(new URL("/login", request.url))
            response.cookies.delete("session")
            return response
         }
      }

      // Token is still valid, continue normally
      return NextResponse.next()

   } catch (error) {
      // The entire cookie is invalid or tampered with. Force logout.
      const response = NextResponse.redirect(new URL("/login", request.url))
      response.cookies.delete("session")
      return response
   }
}

// Only run this middleware on protected routes to save performance
export const config = {
   matcher: [
      "/u/:path*"
   ],
}