function requireEnv(value: string | undefined, key: string): string {
    if (!value || value.trim() === "") {
        console.warn(`Warning: Missing environment variable: ${key}`);
        return "";
    }
    return value;
}

export const env = {
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000",
    NEXT_PUBLIC_GEMINI_API_KEY: requireEnv(process.env.NEXT_PUBLIC_GEMINI_API_KEY, "NEXT_PUBLIC_GEMINI_API_KEY"),
};