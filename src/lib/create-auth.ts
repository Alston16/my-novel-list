import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { Database } from "@/db/client";
import * as schema from "@/db/schema";

type AuthConfig = {
  db: Database;
  secret: string;
  baseURL: string;
  github: { clientId: string; clientSecret: string };
};

/**
 * One place for auth settings, so tests exercise the same configuration as the
 * app. Tests pass extra plugins; the app never imports those.
 */
export function createAuth<const P extends BetterAuthPlugin[]>(
  { db, secret, baseURL, github }: AuthConfig,
  plugins: P,
) {
  return betterAuth({
    appName: "MyNovelList",
    secret,
    baseURL,
    database: drizzleAdapter(db, { provider: "pg", schema, transaction: true }),
    socialProviders: { github },
    user: {
      additionalFields: {
        // input: false means no request can set or change a role.
        role: {
          type: ["user", "admin"],
          required: true,
          defaultValue: "user",
          input: false,
        },
      },
    },
    // GitHub's tokens are only needed during sign-in, so never store them readable.
    account: { encryptOAuthTokens: true },
    // Better Auth skips this check when NODE_ENV is "test"; keep it on everywhere.
    advanced: { disableOriginCheck: false },
    plugins,
  });
}
