DROP INDEX "attempts_board_idx";--> statement-breakpoint
ALTER TABLE "answers" ADD COLUMN "lesson" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "lessons" text DEFAULT '' NOT NULL;