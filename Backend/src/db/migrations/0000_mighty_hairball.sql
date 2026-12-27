CREATE TABLE "characters" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "characters_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"series_id" integer NOT NULL,
	"name" text NOT NULL,
	"aliases" text[] DEFAULT '{}' NOT NULL,
	"role" text NOT NULL,
	"summary" text NOT NULL,
	"first_appearance_chapter" integer NOT NULL,
	"organisation" text[] DEFAULT '{}' NOT NULL,
	"race" text
);
--> statement-breakpoint
CREATE TABLE "relationships" (
	"character_id" integer NOT NULL,
	"related_character_id" integer NOT NULL,
	"type" text NOT NULL,
	CONSTRAINT "relationships_character_id_related_character_id_type_pk" PRIMARY KEY("character_id","related_character_id","type"),
	CONSTRAINT "no_self_relationship" CHECK ("relationships"."character_id" <> "relationships"."related_character_id")
);
--> statement-breakpoint
CREATE TABLE "series" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "series_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"alternative_titles" text[] DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "relationships" ADD CONSTRAINT "relationships_related_character_id_characters_id_fk" FOREIGN KEY ("related_character_id") REFERENCES "public"."characters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "characters_series_id_idx" ON "characters" USING btree ("series_id");--> statement-breakpoint
CREATE INDEX "relationships_related_idx" ON "relationships" USING btree ("related_character_id");