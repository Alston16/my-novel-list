import { eq } from "drizzle-orm";
import type { Database } from "./client";
import { user } from "./schema";

/** Returns false when nobody has signed in with that email yet. */
export async function grantAdmin(db: Database, email: string) {
  const updated = await db
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.email, email.trim().toLowerCase()))
    .returning({ id: user.id });
  return updated.length === 1;
}
