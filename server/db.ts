// ── AGENT-OWNED: business data-access ─────────────────────────────────────────
// Kalix Quiz Mania. There are no accounts: a player is identified by the display
// name they type plus an anonymous `playerKey` their browser keeps in
// localStorage. Every player-scoped query filters by that key, so one browser can
// never read or delete another player's attempt. The key is not a credential —
// it grants nothing beyond the rows it created.
//
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./_core/db";
import { answers, attempts } from "../drizzle/schema";
import { parseLessonKeys } from "../shared/syllabus";

export type AttemptRow = typeof attempts.$inferSelect;

export async function createAttempt(input: {
  playerKey: string;
  playerName: string;
  classNo: number;
  section: string;
  lessons: string[];
  total: number;
  score: number;
  percent: number;
  durationSec: number;
  answers: { questionIndex: number; chapter: number; lesson: string; selected: number; correct: boolean }[];
}) {
  const sorted = [...new Set(input.lessons)].sort();
  const [row] = await db
    .insert(attempts)
    .values({
      playerKey: input.playerKey,
      playerName: input.playerName,
      classNo: input.classNo,
      section: input.section,
      // Legacy columns stay populated so older rows and any old link still read.
      chapter: 0,
      chapters: "",
      lessons: sorted.join(","),
      total: input.total,
      score: input.score,
      percent: input.percent,
      durationSec: input.durationSec,
    })
    .returning();

  if (input.answers.length > 0) {
    await db.insert(answers).values(
      input.answers.map((a) => ({
        attemptId: row.id,
        questionIndex: a.questionIndex,
        chapter: a.chapter,
        lesson: a.lesson,
        selected: a.selected,
        correct: a.correct,
      })),
    );
  }
  return row;
}

export async function listAttemptsByPlayer(playerKey: string, limit = 50) {
  return db
    .select()
    .from(attempts)
    .where(eq(attempts.playerKey, playerKey))
    .orderBy(desc(attempts.createdAt))
    .limit(limit);
}

export async function getAttemptForPlayer(id: string, playerKey: string) {
  const [row] = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.id, id), eq(attempts.playerKey, playerKey)))
    .limit(1);
  if (!row) return null;
  const rows = await db
    .select()
    .from(answers)
    .where(eq(answers.attemptId, id))
    .orderBy(asc(answers.questionIndex));
  return { attempt: row, answers: rows };
}

export async function deleteAttempt(id: string, playerKey: string) {
  const removed = await db
    .delete(attempts)
    .where(and(eq(attempts.id, id), eq(attempts.playerKey, playerKey)))
    .returning({ id: attempts.id });
  return { ok: removed.length > 0 };
}

/** Aggregate stats for one player's progress page. */
export async function statsForPlayer(playerKey: string) {
  const rows = await db
    .select({
      lessons: attempts.lessons,
      total: attempts.total,
      score: attempts.score,
      percent: attempts.percent,
      durationSec: attempts.durationSec,
      createdAt: attempts.createdAt,
    })
    .from(attempts)
    .where(eq(attempts.playerKey, playerKey))
    .orderBy(desc(attempts.createdAt));

  const count = rows.length;
  const best = count ? Math.max(...rows.map((r) => r.percent)) : 0;
  const avg = count ? Math.round(rows.reduce((s, r) => s + r.percent, 0) / count) : 0;
  const totalCorrect = rows.reduce((s, r) => s + r.score, 0);
  const totalAsked = rows.reduce((s, r) => s + r.total, 0);

  // Accuracy is attributed to every lesson the paper was drawn from, so a mixed
  // paper contributes to each of its lessons rather than to a single bucket.
  const byLesson = new Map<string, { asked: number; correct: number; tests: number }>();
  for (const r of rows) {
    for (const key of parseLessonKeys(r.lessons)) {
      const cur = byLesson.get(key) ?? { asked: 0, correct: 0, tests: 0 };
      cur.asked += r.total;
      cur.correct += r.score;
      cur.tests += 1;
      byLesson.set(key, cur);
    }
  }

  return {
    tests: count,
    best,
    average: avg,
    totalCorrect,
    totalAsked,
    lessons: [...byLesson.entries()]
      .map(([lesson, v]) => ({
        lesson,
        tests: v.tests,
        asked: v.asked,
        correct: v.correct,
        percent: v.asked ? Math.round((v.correct / v.asked) * 100) : 0,
      }))
      .sort((a, b) => a.lesson.localeCompare(b.lesson)),
  };
}
