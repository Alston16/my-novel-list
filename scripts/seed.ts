import { seed } from "../src/db/seed";
import { connectFromArgs, run } from "./database";

run(async () => {
  const { db, close } = connectFromArgs();
  try {
    const { added, total } = await seed(db);
    console.log(`Added ${added} works; ${total - added} were already there.`);
  } finally {
    await close();
  }
});
