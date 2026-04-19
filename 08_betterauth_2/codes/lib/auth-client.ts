import { createAuthClient } from "better-auth/client";

// No baseURL needed — same origin as the Next.js app
export const authClient = createAuthClient();
