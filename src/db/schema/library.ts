import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const workType = pgEnum("work_type", ["novel", "webnovel"]);

export const publicationStatus = pgEnum("publication_status", [
  "ongoing",
  "complete",
  "hiatus",
  "dropped",
]);

export const readingStatus = pgEnum("reading_status", [
  "reading",
  "completed",
  "plan_to_read",
  "dropped",
  "on_hold",
]);

const createdAt = timestamp("created_at", { withTimezone: true })
  .defaultNow()
  .notNull();
const updatedAt = timestamp("updated_at", { withTimezone: true })
  .defaultNow()
  .$onUpdate(() => new Date())
  .notNull();

export const authors = pgTable(
  "authors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
  },
  (t) => [
    uniqueIndex("authors_name_unique").on(sql`lower(${t.name})`),
    check("authors_name_length", sql`char_length(btrim(${t.name})) between 1 and 255`),
  ],
);

export const works = pgTable(
  "works",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: workType("type").notNull(),
    title: text("title").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => authors.id, { onDelete: "restrict" }),
    coverUrl: text("cover_url").notNull(),
    summary: text("summary").notNull(),
    /** Pages for a novel, chapters for a webnovel. */
    totalUnits: integer("total_units").notNull(),
    publicationStatus: publicationStatus("publication_status"),
    createdAt,
    updatedAt,
  },
  (t) => [
    uniqueIndex("works_type_author_title_unique").on(
      t.type,
      t.authorId,
      sql`lower(${t.title})`,
    ),
    index("works_author_id_idx").on(t.authorId),
    // The target of reading_entries' composite foreign key.
    unique("works_id_total_units_unique").on(t.id, t.totalUnits),
    check("works_title_length", sql`char_length(btrim(${t.title})) between 1 and 255`),
    check("works_total_units_positive", sql`${t.totalUnits} >= 1`),
    check("works_cover_url_safe", sql`${t.coverUrl} ~ '^(https://|/covers/)'`),
    check(
      "works_publication_status_webnovel_only",
      sql`(${t.type} = 'webnovel') = (${t.publicationStatus} is not null)`,
    ),
  ],
);

export const genres = pgTable("genres", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
});

export const workGenres = pgTable(
  "work_genres",
  {
    workId: uuid("work_id")
      .notNull()
      .references(() => works.id, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => genres.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.workId, t.genreId] }),
    index("work_genres_genre_id_idx").on(t.genreId),
  ],
);

export const readingEntries = pgTable(
  "reading_entries",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    workId: uuid("work_id").notNull(),
    status: readingStatus("status").notNull(),
    score: smallint("score"),
    progress: integer("progress").default(0).notNull(),
    /**
     * A copy of works.total_units that Postgres keeps in sync through the
     * foreign key below. It lets a plain CHECK cap progress at the total.
     */
    totalUnits: integer("total_units").notNull(),
    createdAt,
    updatedAt,
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.workId] }),
    foreignKey({
      name: "reading_entries_work_fk",
      columns: [t.workId, t.totalUnits],
      foreignColumns: [works.id, works.totalUnits],
    })
      .onDelete("cascade")
      .onUpdate("cascade"),
    index("reading_entries_work_id_idx").on(t.workId),
    check("reading_entries_score_range", sql`${t.score} between 1 and 10`),
    check(
      "reading_entries_progress_range",
      sql`${t.progress} between 0 and ${t.totalUnits}`,
    ),
  ],
);
