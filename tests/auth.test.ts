import { eq } from "drizzle-orm";
import { testUtils } from "better-auth/plugins";
import { afterAll, beforeAll, expect, test } from "vitest";
import { user } from "@/db/schema";
import { createAuth } from "@/lib/create-auth";
import { createTestDatabase } from "./database";

const baseURL = "http://localhost:3000";
let ctx: Awaited<ReturnType<typeof setUp>>;

async function setUp() {
  const { db, close } = await createTestDatabase();
  const auth = createAuth(
    {
      db,
      secret: "test-only-secret-that-is-long-enough-1234",
      baseURL,
      github: { clientId: "test-client", clientSecret: "test-secret" },
    },
    [testUtils()],
  );
  const { test: helpers } = await auth.$context;
  return { db, close, auth, helpers };
}

async function signedInUser() {
  const saved = await ctx.helpers.saveUser(
    ctx.helpers.createUser({ email: `${crypto.randomUUID()}@example.com` }),
  );
  const { headers } = await ctx.helpers.login({ userId: saved.id });
  return { id: saved.id, headers };
}

function post(path: string, body: unknown, headers = new Headers()) {
  const all = new Headers(headers);
  all.set("content-type", "application/json");
  all.set("origin", baseURL);
  return ctx.auth.handler(
    new Request(`${baseURL}/api/auth${path}`, {
      method: "POST",
      headers: all,
      body: JSON.stringify(body),
    }),
  );
}

beforeAll(async () => {
  ctx = await setUp();
});
afterAll(() => ctx.close());

test("GitHub sign-in starts with the right client and callback", async () => {
  const { url } = await ctx.auth.api.signInSocial({
    body: { provider: "github", callbackURL: "/my-list" },
  });
  const target = new URL(url!);
  expect(target.origin).toBe("https://github.com");
  expect(target.searchParams.get("client_id")).toBe("test-client");
  expect(target.searchParams.get("redirect_uri")).toBe(
    `${baseURL}/api/auth/callback/github`,
  );
});

test("sign-in refuses to redirect to another site", async () => {
  const response = await post("/sign-in/social", {
    provider: "github",
    callbackURL: "https://evil.example",
  });
  expect(response.status).toBe(403);
});

test("email and password sign-up is off", async () => {
  const email = "password@example.com";
  const response = await post("/sign-up/email", {
    name: "P",
    email,
    password: "long-enough-password",
  });
  expect(response.ok).toBe(false);
  expect(await ctx.db.select().from(user).where(eq(user.email, email))).toEqual([]);
});

test("a session identifies its user, who starts without admin rights", async () => {
  const { id, headers } = await signedInUser();
  const session = await ctx.auth.api.getSession({ headers });
  expect(session?.user).toMatchObject({ id, role: "user" });
  expect(await ctx.auth.api.getSession({ headers: new Headers() })).toBeNull();
});

test("a user can't make themselves an admin", async () => {
  const { id, headers } = await signedInUser();
  const response = await post("/update-user", { name: "New", role: "admin" }, headers);
  expect(response.ok).toBe(false);
  const [row] = await ctx.db.select().from(user).where(eq(user.id, id));
  expect(row.role).toBe("user");
});

test("signing out ends the session on the server", async () => {
  const { headers } = await signedInUser();
  expect((await post("/sign-out", {}, headers)).ok).toBe(true);
  expect(await ctx.auth.api.getSession({ headers })).toBeNull();
});
