import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { createAuth } from "./create-auth";
import { env } from "./env";

export const auth = createAuth(
  {
    db,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },
  [nextCookies()], // Must stay last: it copies auth cookies onto Server Action responses.
);
