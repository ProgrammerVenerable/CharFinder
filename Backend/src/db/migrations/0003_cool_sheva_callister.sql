CREATE TYPE "public"."status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
ALTER TABLE "characters" ADD COLUMN "status" "status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "series" ADD COLUMN "status" "status" DEFAULT 'pending' NOT NULL;
--> statement-breakpoint
UPDATE "series" SET "status" = 'approved';--> statement-breakpoint
UPDATE "characters" SET "status" = 'approved';
