CREATE TYPE "public"."series_provider" AS ENUM('mangadex');--> statement-breakpoint
CREATE TABLE "series_external_ids" (
	"series_id" integer NOT NULL,
	"provider" "series_provider" NOT NULL,
	"external_id" text NOT NULL,
	CONSTRAINT "series_external_ids_provider_external_id_pk" PRIMARY KEY("provider","external_id")
);
--> statement-breakpoint
ALTER TABLE "series_external_ids" ADD CONSTRAINT "series_external_ids_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "series_external_ids_series_id_idx" ON "series_external_ids" USING btree ("series_id");