import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "./auth";

/**
 * Reads the session from the database, at most once per request. Returns only
 * what pages need, so emails and session tokens can't leak to the browser.
 */
export const getCurrentUser = cache(async () => {
  // Prefetches also have cookies. Wait for a real visit, or Next.js starts the
  // query while prefetching and cancels it halfway.
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, image, role } = session.user;
  return { id, name, image: image ?? null, role };
});

/** Call this inside every protected page and Server Action. */
export async function requireUser(returnTo: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
  return user;
}
