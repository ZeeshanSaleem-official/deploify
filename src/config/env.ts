function requireEnv(value: string | undefined, key: string): string {
    if (!value || value.trim() === "") {
        const err = `Missing required environment variable: ${key}`;
        console.error(err);
        throw new Error(err);
    }
    return value;
}

export const env = {
    NEXT_PUBLIC_BACKEND_URL: requireEnv(process.env.NEXT_PUBLIC_BACKEND_URL, "NEXT_PUBLIC_BACKEND_URL"),
};