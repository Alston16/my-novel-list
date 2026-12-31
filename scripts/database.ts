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

  console.log(`Database: ${explicit ? file : "default environment"}`);
  return { ...connect(url), args };
}

/** Prints a failure without the connection string that some errors carry. */
export function run(main: () => Promise<void>) {
  main().catch((error: unknown) => {
    const text = error instanceof Error ? error.message : String(error);
    const cause =
      error instanceof Error && error.cause instanceof Error
        ? ` (${error.cause.message})`
        : "";
    console.error(
      `Failed: ${text}${cause}`.replace(/postgres(ql)?:\/\/\S+/g, "[database url]"),
    );
    process.exitCode = 1;
  });
}
