import { pgTable, uuid, text, timestamp, index, bigint, integer, boolean } from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM TABLE — managed by the scaffold. The Agent MUST NOT redefine or drop
// the auth columns here; it only ADDS business tables below (DESIGN §5.1).
// ─────────────────────────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"), // null for SSO-linked users (future)
  name: text("name"),
  role: text("role").notNull().default("user"), // 'user' | 'admin'
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// SYSTEM TABLE — managed by the scaffold, written by server/_core/storage.ts.
export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull().unique(),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    size: bigint("size", { mode: "number" }).notNull(),
    contentType: text("content_type"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("files_owner_idx").on(t.ownerId), index("files_created_idx").on(t.createdAt)],
);

// ─────────────────────────────────────────────────────────────────────────────
// BUSINESS TABLES — Kalix Quiz Mania
// ─────────────────────────────────────────────────────────────────────────────

// Scaffold's example table, kept so the migration history stays linear (unused).
export const items = pgTable(
  "items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    notes: text("notes"),
    coverUrl: text("cover_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("items_owner_idx").on(t.ownerId)],
);

// One row per completed one-mark test.
//
// The app has NO accounts: a player is identified only by the display name they
// type plus an anonymous `playerKey` the browser keeps in localStorage. That key
// is not a login — it carries no credential and grants no access — it only lets
// the same browser read back its own history. `userId` is kept nullable for rows
// written before accounts were removed.
export const attempts = pgTable(
  "attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    // Anonymous per-browser id (uuid). Null only on pre-accounts rows.
    playerKey: text("player_key"),
    // Display name the player typed.
    playerName: text("player_name").notNull(),
    // The class the player picked at login (12 today). Stored with the paper so
    // a player's history stays tied to the class they were in.
    classNo: integer("class_no").notNull().default(12),
    // The section the player typed at login, e.g. "A" or "D". Empty on rows
    // written before sections were asked for.
    section: text("section").notNull().default(""),
    // Legacy single-chapter column (1-16, 0 = mixed). Kept so old rows still read.
    chapter: integer("chapter").notNull().default(0),
    // Legacy chapter list, e.g. "1,3,5". Empty on pre-accounts rows.
    chapters: text("chapters").notNull().default(""),
    // The syllabus lesson keys this paper was drawn from, comma separated and
    // sorted, e.g. "12-computer-science-1,12-computer-science-3".
    lessons: text("lessons").notNull().default(""),
    total: integer("total").notNull(),
    score: integer("score").notNull(),
    percent: integer("percent").notNull(),
    durationSec: integer("duration_sec").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("attempts_user_idx").on(t.userId),
    index("attempts_player_idx").on(t.playerKey),
    index("attempts_class_idx").on(t.classNo),
  ],
);

// One row per question answered inside an attempt.
export const answers = pgTable(
  "answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    // Index into shared/questions.ts QUESTIONS.
    questionIndex: integer("question_index").notNull(),
    // Legacy chapter number of the question (1-16).
    chapter: integer("chapter").notNull(),
    // Syllabus lesson key the question came from.
    lesson: text("lesson").notNull().default(""),
    selected: integer("selected").notNull(), // 0-3
    correct: boolean("correct").notNull(),
  },
  (t) => [index("answers_attempt_idx").on(t.attemptId)],
);
