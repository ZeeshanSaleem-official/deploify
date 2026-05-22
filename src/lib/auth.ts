import { cookies } from 'next/headers'
import * as jose from 'jose'

// 1. Define the interface to perfectly match your Go SessionClaims JSON output
export interface Session {
    userId: string;
    email: string;
    accessToken: string;
    accessTokenExp: number;
    refreshToken: string;
    exp: number; // Added automatically by jwt.RegisteredClaims in Go
}

// 2. The server-side auth helper
export async function auth(): Promise<Session | null> {
    // Await the cookies() function (Required in Next.js 15)
    const cookieStore = await cookies()
    const token = cookieStore.get('session')?.value

    if (!token) {
        return null // User is not logged in
    }

    try {
        // Read the exact same secret you used in your Go backend
        const secretKey = process.env.JWT_SECRET

        if (!secretKey) {
            throw new Error("JWT_SECRET is not defined in .env")
        }

        const secret = new TextEncoder().encode(secretKey)

        // Verify and decode the cookie
        const { payload } = await jose.jwtVerify(token, secret)

        // Return the strongly-typed data so your IDE gives you autocomplete
        return payload as unknown as Session

    } catch (error) {
        // If the token is tampered with or completely expired (beyond the 7 days),
        // it will fail verification and treat the user as logged out.
        return null
    }
}