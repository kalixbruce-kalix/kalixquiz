ALTER TABLE "attempts" ADD COLUMN "class_no" integer DEFAULT 12 NOT NULL;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "section" text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX "attempts_class_idx" ON "attempts" USING btree ("class_no");