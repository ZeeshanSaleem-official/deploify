function requireEnv(value: string | undefined, key: string): string {
    // If running on the client, skip throwing errors for server-only variables
    if (typeof window !== 'undefined' && !key.startsWith('NEXT_PUBLIC_')) {
        return value || "";
    }

    if (!value || value.trim() === "") {
        console.warn(`Warning: Missing environment variable: ${key}`);
        return "";
    }
    return value;
}

const DEFAULT_DEV_JWT_SECRET = "deploify-local-dev-jwt-secret-change-in-prod";

export function getServerBackendUrl(): string {
    return process.env.INTERNAL_BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
}

export function getJwtSecret(): string {
    return process.env.JWT_SECRET || DEFAULT_DEV_JWT_SECRET;
}

export const env = {
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080",
    NEXT_PUBLIC_GEMINI_API_KEY: requireEnv(process.env.NEXT_PUBLIC_GEMINI_API_KEY, "NEXT_PUBLIC_GEMINI_API_KEY"),
    resendApiKey: requireEnv(process.env.RESEND_API_KEY, "RESEND_API_KEY"),
    resendEmailDomain: requireEnv(process.env.RESEND_EMAIL_DOMAIN, "RESEND_EMAIL_DOMAIN"),
    resendSupportEmail: requireEnv(process.env.OUR_SUPPORT_EMAIL, "OUR_SUPPORT_EMAIL"),
    portfolioUrl: process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://deploify.cloud",
};