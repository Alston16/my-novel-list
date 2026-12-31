import { migrate } from "drizzle-orm/neon-serverless/migrator";
import { connectFromArgs, run } from "./database";

run(async () => {
  const { db, close } = connectFromArgs();
  try {
    await migrate(db, { migrationsFolder: "drizzle" });
    console.log("Migrations are up to date.");
  } finally {
    await close();
  }
});
