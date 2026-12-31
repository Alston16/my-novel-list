CREATE TYPE "public"."publication_status" AS ENUM('ongoing', 'complete', 'hiatus', 'dropped');--> statement-breakpoint
CREATE TYPE "public"."reading_status" AS ENUM('reading', 'completed', 'plan_to_read', 'dropped', 'on_hold');--> statement-breakpoint
CREATE TYPE "public"."work_type" AS ENUM('novel', 'webnovel');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"role" text DEFAULT 'user' NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "authors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "authors_name_length" CHECK (char_length(btrim("authors"."name")) between 1 and 255)
);
--> statement-breakpoint
CREATE TABLE "genres" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "genres_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	CONSTRAINT "genres_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "reading_entries" (
	"user_id" text NOT NULL,
	"work_id" uuid NOT NULL,
	"status" "reading_status" NOT NULL,
	"score" smallint,
	"progress" integer DEFAULT 0 NOT NULL,
	"total_units" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reading_entries_user_id_work_id_pk" PRIMARY KEY("user_id","work_id"),
	CONSTRAINT "reading_entries_score_range" CHECK ("reading_entries"."score" between 1 and 10),
	CONSTRAINT "reading_entries_progress_range" CHECK ("reading_entries"."progress" between 0 and "reading_entries"."total_units")
);
--> statement-breakpoint
CREATE TABLE "work_genres" (
	"work_id" uuid NOT NULL,
	"genre_id" integer NOT NULL,
	CONSTRAINT "work_genres_work_id_genre_id_pk" PRIMARY KEY("work_id","genre_id")
);
--> statement-breakpoint
CREATE TABLE "works" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "work_type" NOT NULL,
	"title" text NOT NULL,
	"author_id" uuid NOT NULL,
	"cover_url" text NOT NULL,
	"summary" text NOT NULL,
	"total_units" integer NOT NULL,
	"publication_status" "publication_status",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "works_id_total_units_unique" UNIQUE("id","total_units"),
	CONSTRAINT "works_title_length" CHECK (char_length(btrim("works"."title")) between 1 and 255),
	CONSTRAINT "works_total_units_positive" CHECK ("works"."total_units" >= 1),
	CONSTRAINT "works_cover_url_safe" CHECK ("works"."cover_url" ~ '^(https://|/covers/)'),
	CONSTRAINT "works_publication_status_webnovel_only" CHECK (("works"."type" = 'webnovel') = ("works"."publication_status" is not null))
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reading_entries" ADD CONSTRAINT "reading_entries_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reading_entries" ADD CONSTRAINT "reading_entries_work_fk" FOREIGN KEY ("work_id","total_units") REFERENCES "public"."works"("id","total_units") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "work_genres" ADD CONSTRAINT "work_genres_work_id_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."works"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_genres" ADD CONSTRAINT "work_genres_genre_id_genres_id_fk" FOREIGN KEY ("genre_id") REFERENCES "public"."genres"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "works" ADD CONSTRAINT "works_author_id_authors_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."authors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE UNIQUE INDEX "authors_name_unique" ON "authors" USING btree (lower("name"));--> statement-breakpoint
CREATE INDEX "reading_entries_work_id_idx" ON "reading_entries" USING btree ("work_id");--> statement-breakpoint
CREATE INDEX "work_genres_genre_id_idx" ON "work_genres" USING btree ("genre_id");--> statement-breakpoint
CREATE UNIQUE INDEX "works_type_author_title_unique" ON "works" USING btree ("type","author_id",lower("title"));--> statement-breakpoint
CREATE INDEX "works_author_id_idx" ON "works" USING btree ("author_id");