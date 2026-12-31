import { parseEnv } from "node:util";
import { existsSync, readFileSync } from "node:fs";
import { connect } from "../src/db/client";

/**
 * Connects using the file given with --env, or .env.local by default.
 * With neither (as on Vercel), uses the variables already set.
 */
export function connectFromArgs() {
  const args = process.argv.slice(2);
  const flag = args.indexOf("--env");
  const file = flag === -1 ? ".env.local" : args[flag + 1];
  const explicit = flag !== -1;
  if (explicit) args.splice(flag, 2);
  if (explicit && (!file || !existsSync(file))) {
    throw new Error(`Env file not found: ${file ?? "(none given)"}`);
  }

  const fromFile =
    file && existsSync(file)
      ? parseEnv(readFileSync(file, "utf8")).DATABASE_URL
      : undefined;
  // A file named on purpose wins. Otherwise real variables win, as in Next.js.
  const url = explicit ? fromFile : process.env.DATABASE_URL || fromFile;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");

  console.log(`Database: ${explicit || (fromFile && url === fromFile) ? file : "DATABASE_URL variable"}`);
  return { ...connect(url), args };
}

/** Digs out the underlying reason: drivers wrap it in causes and ErrorEvents. */
function describe(error: unknown): string {
  if (!(error instanceof Object)) return String(error);
  const { message, cause, error: inner } = error as {
    message?: unknown;
    cause?: unknown;
    error?: unknown;
  };
  const next = cause ?? inner;
  return [message, next && describe(next)].filter(Boolean).join(" - ") || "unknown error";
}

/** Prints a failure without the connection string that some errors carry. */
export function run(main: () => Promise<void>) {
  main().catch((error: unknown) => {
    const text = describe(error).replace(/postgres(ql)?:\/\/\S+/g, "[database url]");
    console.error(`Failed: ${text}`);
    if (/ENOTFOUND|fetch failed|network error/.test(text)) {
      console.error("The database host could not be reached. Check your DNS and network.");
    }
    process.exitCode = 1;
  });
}
