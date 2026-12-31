import { expect, test } from "@playwright/test";
import { signInTestUser } from "./sign-in";

test("home page fits the screen and offers sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the skip link is the first keyboard stop", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("my list sends signed-out visitors to sign in", async ({ page }) => {
  await page.goto("/my-list");
  await expect(page).toHaveURL("/sign-in?next=%2Fmy-list");
  await expect(page.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
});

test("a failed sign-in is explained", async ({ page }) => {
  await page.goto("/sign-in?error=access_denied");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Sign-in didn’t finish",
  );
});

test.describe("with a test database", () => {
  test.skip(!process.env.E2E_DATABASE_URL, "needs .env.test.local");

  test("a made-up session cookie is rejected by the page itself", async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: "better-auth.session_token", value: "fake.fake", url: "http://localhost:3100" },
    ]);
    await page.goto("/my-list");
    await expect(page).toHaveURL("/sign-in?next=%2Fmy-list");
  });

  test("a signed-in reader can open the menu by keyboard and sign out", async ({
    page,
    context,
  }) => {
    const cleanUp = await signInTestUser(context);
    try {
      await page.goto("/my-list");
      await expect(page.getByText("You’re signed in, Test Reader")).toBeVisible();
      await page.getByRole("button", { name: "Account" }).press("Enter");
      const signOut = page.getByRole("button", { name: "Sign out" });
      await expect(signOut).toBeInViewport({ ratio: 1 });
      await page.keyboard.press("Escape");
      await expect(signOut).toBeHidden();
      await page.getByRole("button", { name: "Account" }).press("Enter");
      await signOut.press("Enter");
      await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
      await page.goto("/my-list");
      await expect(page).toHaveURL("/sign-in?next=%2Fmy-list");
    } finally {
      await cleanUp();
    }
  });
});
