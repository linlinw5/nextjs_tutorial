import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db/client";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
  },
  secret: "dev-secret-change-in-production-must-be-32-chars",
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  // nextCookies: when auth.api.* is called from a Server Action,
  // this plugin writes the Set-Cookie header via next/headers automatically
  plugins: [nextCookies()],
});
