import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
  GITHUB_CLIENT_ID: z.string().min(1),
  GITHUB_CLIENT_SECRET: z.string().min(1),
});

/** Fails at startup with the names of bad variables, never their values. */
function readEnv() {
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const result = envSchema.safeParse({
    ...process.env,
    BETTER_AUTH_URL:
      process.env.BETTER_AUTH_URL ||
      (vercelHost ? `https://${vercelHost}` : undefined),
  });
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((i) => i.path.join(".")))];
    throw new Error(
      `Missing or invalid environment variables: ${names.join(", ")}. See .env.example.`,
    );
  }
  return result.data;
}

export const env = readEnv();
