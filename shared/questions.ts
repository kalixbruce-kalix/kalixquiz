// ── Question bank ───────────────────────────────────────────────────────────
//
// The app now covers Class 12 only, with four subjects: Physics, Chemistry,
// Mathematics and Computer Science. This file holds the four banks that exist —
// Class 12 Mathematics, Class 12 Physics, Class 12 Chemistry and Class 12
// Computer Science — and nothing else.
//
// Class 10 (Science / Mathematics / Social Science) was removed together with
// its subjects. Nothing is ever generated to fill a gap: a lesson with no bank
// reports 0 questions and the UI shows it as "Questions not loaded yet".

export type Question = { c: number; q: string; o: [string, string, string, string]; a: number };

import { C12_MATHS_QUESTIONS } from "./questions-c12-maths";
export { C12_MATHS_QUESTIONS };

import { C12_PHYSICS_QUESTIONS } from "./questions-c12-physics";
export { C12_PHYSICS_QUESTIONS };

import { C12_CHEMISTRY_QUESTIONS } from "./questions-c12-chemistry";
export { C12_CHEMISTRY_QUESTIONS };

import { C12_CS_QUESTIONS } from "./questions-c12-cs";
export { C12_CS_QUESTIONS };

export const QUESTIONS_PER_TEST = 20;

// ── Lesson-keyed question bank ──────────────────────────────────────────────
//
// The app's identity for a lesson is its syllabus key, so the bank is indexed by
// that key: "12-physics-3" holds unit 3's questions.
//
// This is the ONLY place questions enter the app. A lesson with no entry here
// has no questions — the UI shows it as "Questions not loaded yet" and the
// server refuses to deal a paper from it.

/** lesson key → the questions transcribed for that lesson. */
export const QUESTION_BANK: Record<string, Question[]> = (() => {
  const bank: Record<string, Question[]> = {};
  // Class 12 Mathematics (Namma Kalvi book-back) carries its lesson key.
  for (const q of C12_MATHS_QUESTIONS) {
    (bank[q.l] ??= []).push({ c: 0, q: q.q, o: q.o, a: q.a });
  }
  // Class 12 Physics (book-back, answers from the PDF's own key page).
  for (const q of C12_PHYSICS_QUESTIONS) {
    (bank[q.l] ??= []).push({ c: 0, q: q.q, o: q.o, a: q.a });
  }
  // Class 12 Chemistry (one-mark questions with answers, units 1–15).
  for (const q of C12_CHEMISTRY_QUESTIONS) {
    (bank[q.l] ??= []).push({ c: 0, q: q.q, o: q.o, a: q.a });
  }
  // Class 12 Computer Science (book-back, chapters 1–16).
  for (const q of C12_CS_QUESTIONS) {
    (bank[q.l] ??= []).push({ c: 0, q: q.q, o: q.o, a: q.a });
  }
  return bank;
})();

// ── One flat pool, with each question's lesson alongside it ─────────────────
//
// The API identifies a question by its index in a single array, so the banks are
// concatenated here and the lesson key is kept in a parallel array.
// `ALL_QUESTIONS[i]` always belongs to `QUESTION_LESSON[i]`.

export const ALL_QUESTIONS: Question[] = [
  ...C12_MATHS_QUESTIONS.map((q) => ({ c: 0, q: q.q, o: q.o, a: q.a })),
  ...C12_PHYSICS_QUESTIONS.map((q) => ({ c: 0, q: q.q, o: q.o, a: q.a })),
  ...C12_CHEMISTRY_QUESTIONS.map((q) => ({ c: 0, q: q.q, o: q.o, a: q.a })),
  ...C12_CS_QUESTIONS.map((q) => ({ c: 0, q: q.q, o: q.o, a: q.a })),
];

export const QUESTION_LESSON: string[] = [
  ...C12_MATHS_QUESTIONS.map((q) => q.l),
  ...C12_PHYSICS_QUESTIONS.map((q) => q.l),
  ...C12_CHEMISTRY_QUESTIONS.map((q) => q.l),
  ...C12_CS_QUESTIONS.map((q) => q.l),
];

/** How many questions a lesson has. 0 means "not loaded yet". */
export function lessonQuestionCount(lessonKey: string): number {
  return QUESTION_BANK[lessonKey]?.length ?? 0;
}

/** Every question in the given lessons, in bank order. */
export function questionsForLessons(lessonKeys: string[]): Question[] {
  const out: Question[] = [];
  for (const key of lessonKeys) out.push(...(QUESTION_BANK[key] ?? []));
  return out;
}

/** Total questions available across the whole app (Maths + Physics + Chemistry + Computer Science). */
export const LOADED_QUESTIONS =
  C12_MATHS_QUESTIONS.length +
  C12_PHYSICS_QUESTIONS.length +
  C12_CHEMISTRY_QUESTIONS.length +
  C12_CS_QUESTIONS.length;

/** How many lessons actually have questions loaded. */
export const LOADED_LESSONS = Object.keys(QUESTION_BANK).length;
