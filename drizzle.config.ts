import { defineConfig } from "drizzle-kit";

// Only used to generate SQL. scripts/migrate.ts applies it.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
});
