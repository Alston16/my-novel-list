import { inArray } from "drizzle-orm";
import type { Database } from "../client";
import { authors, genres, workGenres, works } from "../schema";
import { genreNames, seedWorks } from "./data";

/**
 * Adds whatever is missing and leaves existing rows alone, so running it again
 * never overwrites edits made in the admin pages.
 */
export async function seed(db: Database) {
  return db.transaction(async (tx) => {
    await tx
      .insert(genres)
      .values(genreNames.map((name) => ({ name })))
      .onConflictDoNothing();

    const authorNames = [...new Set(seedWorks.map((w) => w.author))];
    await tx
      .insert(authors)
      .values(authorNames.map((name) => ({ name })))
      .onConflictDoNothing();

    const authorRows = await tx
      .select()
      .from(authors)
      .where(inArray(authors.name, authorNames));
    const authorIds = new Map(authorRows.map((a) => [a.name, a.id]));
    const genreIds = new Map(
      (await tx.select().from(genres)).map((g) => [g.name, g.id]),
    );

    let added = 0;
    for (const work of seedWorks) {
      const [row] = await tx
        .insert(works)
        .values({
          type: work.type,
          title: work.title,
          authorId: authorIds.get(work.author)!,
          coverUrl: `/covers/${work.slug}.svg`,
          summary: work.summary,
          totalUnits: work.totalUnits,
          publicationStatus:
            work.type === "webnovel" ? work.publicationStatus : null,
        })
        .onConflictDoNothing()
        .returning({ id: works.id });
      if (!row) continue;
      added += 1;
      await tx.insert(workGenres).values(
        work.genres.map((name) => ({
          workId: row.id,
          genreId: genreIds.get(name)!,
        })),
      );
    }
    return { added, total: seedWorks.length };
  });
}
