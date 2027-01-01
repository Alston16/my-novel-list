import { z } from "zod";

const BASE = "http://internal.invalid";

/** Accepts only paths on this site, so sign-in can't be used to redirect elsewhere. */
const returnPath = z
  .string()
  .max(500)
  .regex(/^\/(?![/\\])[^\\\s]*$/)
  .refine((path) => URL.canParse(path, BASE) && new URL(path, BASE).origin === BASE);

export function safeReturnPath(value: unknown) {
  const result = returnPath.safeParse(value);
  return result.success ? result.data : "/";
}
