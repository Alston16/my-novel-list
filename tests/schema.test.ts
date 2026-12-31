import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { authors, readingEntries, user, works } from "@/db/schema";
import { grantAdmin } from "@/db/grant-admin";
import { seed } from "@/db/seed";
import { createTestDatabase } from "./database";

let ctx: Awaited<ReturnType<typeof createTestDatabase>>;
let authorId: string;

const work = (values: Partial<typeof works.$inferInsert> = {}) => ({
  type: "novel" as const,
  title: crypto.randomUUID(),
  authorId,
  coverUrl: "https://example.com/cover.png",
  summary: "Test",
  totalUnits: 100,
  ...values,
});

async function addWork(values?: Partial<typeof works.$inferInsert>) {
  const [row] = await ctx.db.insert(works).values(work(values)).returning();
  return row;
}

/** Expects the named database constraint to reject the query. */
async function expectViolation(query: PromiseLike<unknown>, constraint: string) {
  const error = await Promise.resolve(query).then(
    () => null,
    (e: Error) => e,
  );
  expect(error, "query should have been rejected").not.toBeNull();
  expect(error?.cause).toMatchObject({ constraint });
}

beforeAll(async () => {
  ctx = await createTestDatabase();
  const [author] = await ctx.db
    .insert(authors)
    .values({ name: "Test Author" })
    .returning();
  authorId = author.id;
  await ctx.db
    .insert(user)
    .values({ id: "reader", name: "Reader", email: "reader@example.com" });
});
afterAll(() => ctx.close());

describe("works", () => {
  test("webnovels need a publication status and novels can't have one", async () => {
    const constraint = "works_publication_status_webnovel_only";
    await expectViolation(ctx.db.insert(works).values(work({ type: "webnovel" })), constraint);
    await expectViolation(
      ctx.db.insert(works).values(work({ publicationStatus: "ongoing" })),
      constraint,
    );
  });

  test("totals must be at least 1", () =>
    expectViolation(
      ctx.db.insert(works).values(work({ totalUnits: 0 })),
      "works_total_units_positive",
    ));

  test("covers must be https or local", async () => {
    for (const coverUrl of ["http://example.com/a.png", "javascript:alert(1)"]) {
      await expectViolation(
        ctx.db.insert(works).values(work({ coverUrl })),
        "works_cover_url_safe",
      );
    }
  });

  test("titles are unique per author and type, ignoring case", async () => {
    await addWork({ title: "Same Title" });
    await expectViolation(
      ctx.db.insert(works).values(work({ title: "same title" })),
      "works_type_author_title_unique",
    );
    await addWork({ title: "Same Title", type: "webnovel", publicationStatus: "ongoing" });
  });

  test("author names are unique, ignoring case", () =>
    expectViolation(
      ctx.db.insert(authors).values({ name: "TEST AUTHOR" }),
      "authors_name_unique",
    ));
});

describe("reading entries", () => {
  const entry = (
    workId: string,
    values: Partial<typeof readingEntries.$inferInsert> = {},
  ) => ({
    userId: "reader",
    workId,
    status: "reading" as const,
    totalUnits: 100,
    ...values,
  });

  test("progress stays between 0 and the total", async () => {
    const { id } = await addWork();
    for (const progress of [-1, 101]) {
      await expectViolation(
        ctx.db.insert(readingEntries).values(entry(id, { progress })),
        "reading_entries_progress_range",
      );
    }
  });

  test("scores are 1 to 10 or empty", async () => {
    const { id } = await addWork();
    for (const score of [0, 11]) {
      await expectViolation(
        ctx.db.insert(readingEntries).values(entry(id, { score })),
        "reading_entries_score_range",
      );
    }
    await ctx.db.insert(readingEntries).values(entry(id));
  });

  test("a user has one entry per work", async () => {
    const { id } = await addWork();
    await ctx.db.insert(readingEntries).values(entry(id));
    await expectViolation(
      ctx.db.insert(readingEntries).values(entry(id)),
      "reading_entries_user_id_work_id_pk",
    );
  });

  test("the copied total can't be wrong and follows the work", async () => {
    const { id } = await addWork();
    await expectViolation(
      ctx.db.insert(readingEntries).values(entry(id, { totalUnits: 999 })),
      "reading_entries_work_fk",
    );
    await ctx.db.insert(readingEntries).values(entry(id, { status: "on_hold" }));
    await ctx.db.update(works).set({ totalUnits: 120 }).where(eq(works.id, id));
    const [row] = await ctx.db
      .select()
      .from(readingEntries)
      .where(eq(readingEntries.workId, id));
    expect(row).toMatchObject({ totalUnits: 120, status: "on_hold" });
  });

  test("deleting a work removes its entries", async () => {
    const { id } = await addWork();
    await ctx.db.insert(readingEntries).values(entry(id));
    await ctx.db.delete(works).where(eq(works.id, id));
    const rows = await ctx.db
      .select()
      .from(readingEntries)
      .where(eq(readingEntries.workId, id));
    expect(rows).toEqual([]);
  });
});

test("the database only accepts known roles", () =>
  expectViolation(
    ctx.db.execute(sql`update "user" set role = 'owner' where id = 'reader'`),
    "user_role_valid",
  ));

test("grantAdmin promotes only an existing user", async () => {
  expect(await grantAdmin(ctx.db, "nobody@example.com")).toBe(false);
  expect(await grantAdmin(ctx.db, " Reader@Example.com ")).toBe(true);
  const [row] = await ctx.db.select().from(user).where(eq(user.id, "reader"));
  expect(row.role).toBe("admin");
});

test("seeding twice adds nothing new and keeps edits", async () => {
  const first = await seed(ctx.db);
  expect(first).toEqual({ added: 20, total: 20 });
  await ctx.db
    .update(works)
    .set({ summary: "Edited" })
    .where(eq(works.title, "Orbiting Quietly"));
  expect(await seed(ctx.db)).toEqual({ added: 0, total: 20 });
  const [row] = await ctx.db
    .select()
    .from(works)
    .where(eq(works.title, "Orbiting Quietly"));
  expect(row.summary).toBe("Edited");
});
