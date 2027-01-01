import { grantAdmin } from "../src/db/grant-admin";
import { connectFromArgs, run } from "./database";

run(async () => {
  const { db, close, args } = connectFromArgs();
  try {
    const [email] = args;
    if (!email) throw new Error("Usage: npm run admin:grant -- you@example.com");
    if (!(await grantAdmin(db, email))) {
      throw new Error("No user has that email. Sign in to the app once first.");
    }
    console.log("Done. That user is now an admin.");
  } finally {
    await close();
  }
});
