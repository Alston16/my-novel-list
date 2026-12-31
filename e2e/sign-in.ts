import type { BrowserContext } from "@playwright/test";
import { testUtils } from "better-auth/plugins";
import { connect } from "../src/db/client";
import { createAuth } from "../src/lib/create-auth";

/**
 * Creates a user and session straight in the test database. The app has no
 * route for this: it works only because the test holds the test server's
 * secret and database.
 */
export async function signInTestUser(context: BrowserContext) {
  const { db, close } = connect(process.env.E2E_DATABASE_URL!);
  const auth = createAuth(
    {
      db,
      secret: "e2e-only-secret-that-is-long-enough-1234",
      baseURL: "http://localhost:3100",
      github: { clientId: "e2e-client", clientSecret: "e2e-secret" },
    },
    [testUtils()],
  );
  const { test: helpers } = await auth.$context;
  const user = await helpers.saveUser(
    helpers.createUser({
      name: "Test Reader",
      email: `${crypto.randomUUID()}@example.com`,
    }),
  );
  await context.addCookies(
    await helpers.getCookies({ userId: user.id, domain: "localhost" }),
  );
  return async () => {
    await helpers.deleteUser(user.id);
    await close();
  };
}
