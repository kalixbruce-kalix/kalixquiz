ALTER TABLE "attempts" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "player_key" text;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "chapters" text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX "attempts_player_idx" ON "attempts" USING btree ("player_key");