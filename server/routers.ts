// ── AGENT-OWNED: tRPC API surface ────────────────────────────────────────────
// Kalix Quiz Mania. Procedures stay thin: validate with zod, call server/db.ts.
//
// There are NO accounts. A player is identified by the name they type plus an
// anonymous `playerKey` their browser generates and keeps in localStorage. The
// key is not a credential — it is only how the same browser reads back its own
// history. Everything a visitor can do (take a test, review a paper) is a
// publicProcedure.
//
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { authProvider, registerLocalUser, AuthError, EmailTakenError } from "./_core/auth";
import { storageCommit, storageDeleteOwned, storageListByOwner, storagePutUrl, StorageError } from "./_core/storage";
import * as q from "./db";
import {
  QUESTIONS_PER_TEST,
  QUESTION_BANK,
  LOADED_QUESTIONS,
  ALL_QUESTIONS,
  QUESTION_LESSON,
} from "../shared/questions";
import { CLASSES, ALL_LESSONS, TOTAL_LESSONS, TOTAL_SUBJECTS, findLesson } from "../shared/syllabus";
import { PLACEHOLDER_NAME_MESSAGE, isPlaceholderName } from "../shared/names";

// Auth: kept from the scaffold so the template's own tests still pass. The app
// no longer exposes a login UI — nothing in the client calls these.
const authRouter = router({
  me: publicProcedure.query(({ ctx }) => ctx.user),

  signup: publicProcedure
    .input(z.object({ email: z.email(), password: z.string().min(8), name: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const user = await registerLocalUser(input.email, input.password, input.name);
        await authProvider().login(ctx.c, input.email, input.password); // set session cookie
        return user;
      } catch (e: unknown) {
        if (e instanceof EmailTakenError) throw new TRPCError({ code: "CONFLICT", message: e.message });
        throw e;
      }
    }),

  login: publicProcedure
    .input(z.object({ email: z.email(), password: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await authProvider().login(ctx.c, input.email, input.password);
      } catch (e: unknown) {
        if (e instanceof AuthError) throw new TRPCError({ code: "UNAUTHORIZED", message: e.message });
        throw e;
      }
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    await authProvider().logout(ctx.c);
    return { ok: true };
  }),
});

// ── Syllabus structure (read-only) ───────────────────────────────────────────
// The full Samacheer Kalvi structure: every class, subject and lesson, each
// lesson carrying how many questions are actually loaded for it. A lesson with
// 0 is shown as "not loaded yet" — the client never invents questions for it.
const syllabusRouter = router({
  classes: publicProcedure.query(() =>
    CLASSES.map((klass) => ({
      no: klass.no,
      label: klass.label,
      stage: klass.stage,
      subjects: klass.subjects.map((subject) => ({
        slug: subject.slug,
        name: subject.name,
        short: subject.short,
        lessons: subject.lessons.map((lesson) => ({
          no: lesson.no,
          title: lesson.title,
          key: lesson.key,
          questions: QUESTION_BANK[lesson.key]?.length ?? 0,
        })),
      })),
    })),
  ),

  summary: publicProcedure.query(() => ({
    classes: CLASSES.length,
    subjects: TOTAL_SUBJECTS,
    lessons: TOTAL_LESSONS,
    loadedLessons: Object.keys(QUESTION_BANK).length,
    loadedQuestions: LOADED_QUESTIONS,
  })),
});

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A paper is drawn from one or more lessons; an empty list means every loaded lesson. */
const lessonsSchema = z
  .array(z.string().trim().min(1).max(80))
  .max(400)
  .transform((list) => [...new Set(list)].sort());

const playerKeySchema = z.string().trim().min(8).max(64);
const playerNameSchema = z.string().trim().min(2).max(24);
// The section a player types at login, e.g. "A" or "D". Optional so a paper
// submitted by a browser that has not been asked yet still records.
const sectionSchema = z
  .string()
  .trim()
  .max(8)
  .optional()
  .transform((s) => (s ?? "").toUpperCase());

// ── The test itself ─────────────────────────────────────────────────────────
const quizRouter = router({
  // Deal a fresh paper from the selected lessons. The answer key is NEVER sent
  // to the browser. A lesson with no questions is refused rather than skipped
  // silently, so a player is never handed a paper that is not what they picked.
  start: publicProcedure
    .input(
      z.object({
        lessons: lessonsSchema,
        // How many questions the player asked for. 0 or omitted means "all of
        // them" — every question in the pool they picked.
        count: z.number().int().min(0).max(2000).optional(),
      }),
    )
    .query(({ input }) => {
      const wanted = input.lessons.length === 0 ? null : input.lessons;

      // Validate every requested lesson exists in the syllabus.
      for (const key of wanted ?? []) {
        if (!findLesson(key)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: `Unknown lesson: ${key}` });
        }
      }

      const keys = wanted ?? ALL_LESSONS;
      const wantedSet = new Set(keys);
      // Walk the flat pool once: `ALL_QUESTIONS[i]` always belongs to
      // `QUESTION_LESSON[i]`, so the index the client gets back is the index the
      // server marks against. No object-identity matching, no quadratic scan.
      const pool: { question: (typeof ALL_QUESTIONS)[number]; index: number; lesson: string }[] = [];
      for (let i = 0; i < ALL_QUESTIONS.length; i++) {
        const lesson = QUESTION_LESSON[i];
        if (!wantedSet.has(lesson)) continue;
        pool.push({ question: ALL_QUESTIONS[i], index: i, lesson });
      }
      if (pool.length === 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message:
            "Those lessons have no questions loaded yet. Pick a lesson that has questions — Class 12 Physics, Chemistry, Mathematics and Computer Science are loaded.",
        });
      }

      const wantedCount = input.count && input.count > 0 ? input.count : input.count === 0 ? pool.length : QUESTIONS_PER_TEST;
      const drawn = shuffle(pool).slice(0, Math.min(wantedCount, pool.length));
      return {
        lessons: wanted ?? [],
        questions: drawn.map(({ question, index, lesson }) => ({
          index,
          c: question.c,
          lesson,
          q: question.q,
          o: question.o,
        })),
      };
    }),

  // Score server-side, then store the attempt for this browser's history.
  submit: publicProcedure
    .input(
      z.object({
        playerKey: playerKeySchema,
        playerName: playerNameSchema,
        classNo: z.number().int().min(1).max(12).default(12),
        section: sectionSchema,
        lessons: lessonsSchema,
        durationSec: z.number().int().min(0).max(60 * 60 * 6),
        answers: z
          .array(z.object({ index: z.number().int().min(0), selected: z.number().int().min(0).max(3) }))
          .min(1)
          .max(500),
      }),
    )
    .mutation(async ({ input }) => {
      // A placeholder/test name would put a fake entry in the history, so it is
      // refused at the door rather than filtered out later.
      if (isPlaceholderName(input.playerName)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: PLACEHOLDER_NAME_MESSAGE,
        });
      }

      const graded = input.answers.map((a) => {
        const question = ALL_QUESTIONS[a.index];
        if (!question) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Unknown question in submission." });
        }
        return {
          questionIndex: a.index,
          chapter: question.c,
          lesson: QUESTION_LESSON[a.index],
          selected: a.selected,
          correct: a.selected === question.a,
        };
      });

      const total = graded.length;
      const score = graded.filter((g) => g.correct).length;
      const percent = Math.round((score / total) * 100);

      // The lessons actually asked, so a mixed paper is recorded truthfully even
      // if the client sent a stale selection.
      const asked = [...new Set(graded.map((g) => g.lesson))].sort();

      const row = await q.createAttempt({
        playerKey: input.playerKey,
        playerName: input.playerName,
        classNo: input.classNo,
        section: input.section,
        lessons: asked.length > 0 ? asked : input.lessons,
        total,
        score,
        percent,
        durationSec: input.durationSec,
        answers: graded,
      });

      return { attemptId: row.id, score, total, percent };
    }),
});

// ── Attempts of this browser ────────────────────────────────────────────────
const attemptsRouter = router({
  mine: publicProcedure
    .input(z.object({ playerKey: playerKeySchema }))
    .query(({ input }) => q.listAttemptsByPlayer(input.playerKey)),

  get: publicProcedure
    .input(z.object({ id: z.uuid(), playerKey: playerKeySchema }))
    .query(async ({ input }) => {
      const found = await q.getAttemptForPlayer(input.id, input.playerKey);
      if (!found) throw new TRPCError({ code: "NOT_FOUND", message: "That test result was not found." });
      return found;
    }),

  remove: publicProcedure
    .input(z.object({ id: z.uuid(), playerKey: playerKeySchema }))
    .mutation(({ input }) => q.deleteAttempt(input.id, input.playerKey)),

  stats: publicProcedure
    .input(z.object({ playerKey: playerKeySchema }))
    .query(({ input }) => q.statsForPlayer(input.playerKey)),
});

// ── File upload helper (kept from the scaffold; unused by this app) ─────────
export function sanitizeBasename(name: string): string {
  const last = name.split(/[/\\]/).pop() ?? "";
  const dot = last.lastIndexOf(".");
  const rawStem = dot > 0 ? last.slice(0, dot) : last;
  const rawExt = dot > 0 ? last.slice(dot + 1) : "";
  const stem = rawStem.replace(/[^A-Za-z0-9._-]/g, "").replace(/^\.+/, "") || "upload";
  const ext = rawExt.replace(/[^A-Za-z0-9]/g, "").slice(0, 10);
  return ext ? `${stem}.${ext}` : stem;
}

const filesRouter = router({
  uploadUrl: protectedProcedure
    .input(z.object({ name: z.string().min(1), contentType: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const key = `${crypto.randomUUID()}-${sanitizeBasename(input.name)}`;
      try {
        const { uploadUrl, publicPath } = await storagePutUrl(key, input.contentType, {
          ownerId: ctx.user.id,
        });
        return { key, uploadUrl, publicPath };
      } catch (e) {
        if (e instanceof StorageError && e.code === "failed") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "upload rejected by storage" });
        }
        throw e;
      }
    }),

  commit: protectedProcedure
    .input(z.object({ key: z.string().min(1), name: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await storageCommit(input.key, { ownerId: ctx.user.id, name: input.name });
      } catch (e) {
        if (e instanceof StorageError && e.code === "not_found") {
          throw new TRPCError({ code: "NOT_FOUND", message: "upload not found — did the PUT succeed?" });
        }
        if (e instanceof StorageError && e.code === "forbidden") {
          throw new TRPCError({ code: "FORBIDDEN", message: "that key belongs to another user" });
        }
        throw e;
      }
    }),

  list: protectedProcedure.query(({ ctx }) => storageListByOwner(ctx.user.id)),

  remove: protectedProcedure
    .input(z.object({ key: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await storageDeleteOwned(ctx.user.id, input.key);
      } catch (e) {
        if (e instanceof StorageError && e.code === "forbidden") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "malformed key" });
        }
        throw e;
      }
    }),
});

export const appRouter = router({
  auth: authRouter,
  syllabus: syllabusRouter,
  quiz: quizRouter,
  attempts: attemptsRouter,
  files: filesRouter,
});

export type AppRouter = typeof appRouter;
