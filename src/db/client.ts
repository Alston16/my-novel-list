import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

// Single queries go over HTTP. Only transactions open a WebSocket, which suits
// short-lived serverless functions.
neonConfig.poolQueryViaFetch = true;

/** Any Postgres driver: Neon in the app, in-process PGlite in tests. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export function connect(connectionString: string) {
  const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 5_000 });
  // Without a listener, a dropped idle socket would crash the process.
  pool.on("error", () => console.error("Idle database connection dropped"));
  return { db: drizzle({ client: pool, schema }), close: () => pool.end() };
}
