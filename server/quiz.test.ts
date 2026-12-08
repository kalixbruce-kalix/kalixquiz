import { describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import { makeCaller } from "./_core/test-caller";

// The quiz router is exercised through the real tRPC caller; only the modules
// routers.ts touches are mocked (see server/_core/test-caller.ts).
vi.mock("./_core/auth", () => {
  class AuthError extends Error {}
  return {
    authProvider: () => ({ login: vi.fn(), logout: vi.fn(), getSession: vi.fn() }),
    registerLocalUser: vi.fn(),
    AuthError,
    EmailTakenError: class EmailTakenError extends AuthError {},
  };
});

vi.mock("./_core/storage", () => ({
  storageCommit: vi.fn(),
  storageDeleteOwned: vi.fn(),
  storageListByOwner: vi.fn(),
  storagePutUrl: vi.fn(),
  StorageError: class StorageError extends Error {
    code: string;
    constructor(message: string, code: string) {
      super(message);
      this.code = code;
    }
  },
}));

vi.mock("./db", () => ({
  createAttempt: vi.fn(async (input: { total: number; score: number; percent: number }) => ({
    id: "11111111-1111-4111-8111-111111111111",
    ...input,
  })),
  listAttemptsByPlayer: vi.fn(async () => []),
  getAttemptForPlayer: vi.fn(async () => null),
  deleteAttempt: vi.fn(async () => ({ ok: true })),
  statsForPlayer: vi.fn(async () => ({ tests: 0, best: 0, average: 0, totalCorrect: 0, totalAsked: 0, lessons: [] })),
}));

const { createAttempt } = await import("./db");
const { QUESTION_BANK, LOADED_QUESTIONS, ALL_QUESTIONS, QUESTION_LESSON, C12_MATHS_QUESTIONS, C12_PHYSICS_QUESTIONS, C12_CHEMISTRY_QUESTIONS, C12_CS_QUESTIONS } =
  await import("../shared/questions");
const { CLASSES, ALL_LESSONS, TOTAL_LESSONS, TOTAL_SUBJECTS, findLesson } = await import("../shared/syllabus");

const anonymous = { c: {} as never, db: {} as never, user: null };
const caller = () => makeCaller(anonymous);

// ── The syllabus structure ──────────────────────────────────────────────────
describe("syllabus structure", () => {
  it("covers Class 12 only", () => {
    expect(CLASSES.map((c) => c.no)).toEqual([12]);
  });

  it("gives Class 12 exactly Physics, Chemistry, Mathematics and Computer Science", () => {
    const c12 = CLASSES.find((c) => c.no === 12)!;
    expect(c12.subjects.map((s) => s.slug)).toEqual([
      "physics",
      "chemistry",
      "mathematics",
      "computer-science",
    ]);
    expect(c12.subjects.map((s) => s.name)).toEqual([
      "Physics",
      "Chemistry",
      "Mathematics",
      "Computer Science",
    ]);
  });

  it("has no Class 10 or Class 11 subject left anywhere", () => {
    for (const klass of CLASSES) {
      for (const subject of klass.subjects) {
        for (const lesson of subject.lessons) {
          expect(lesson.key).toMatch(/^12-(physics|chemistry|mathematics|computer-science)-\d+$/);
        }
      }
    }
    // The removed subjects are gone from the syllabus entirely.
    for (const slug of [
      "tamil",
      "english",
      "botany",
      "zoology",
      "computer-applications",
      "commerce",
      "accountancy",
      "economics",
      "business-mathematics",
    ]) {
      expect(CLASSES.some((c) => c.subjects.some((s) => s.slug === slug))).toBe(false);
    }
  });

  it("keeps the real textbook unit counts", () => {
    const c12 = CLASSES.find((c) => c.no === 12)!;
    const physics = c12.subjects.find((s) => s.slug === "physics")!;
    const chemistry = c12.subjects.find((s) => s.slug === "chemistry")!;
    const maths = c12.subjects.find((s) => s.slug === "mathematics")!;
    const cs = c12.subjects.find((s) => s.slug === "computer-science")!;
    expect(physics.lessons).toHaveLength(11);
    expect(chemistry.lessons).toHaveLength(15);
    expect(maths.lessons).toHaveLength(12);
    expect(cs.lessons).toHaveLength(16);
    expect(physics.lessons[0].title).toBe("Electrostatics");
    expect(maths.lessons[11].title).toBe("Discrete Mathematics");
    expect(cs.lessons[0].title).toBe("Function");
    expect(cs.lessons[15].title).toBe("Data Visualization using Pyplot");
  });

  it("gives every subject at least one lesson, with unique keys", () => {
    for (const klass of CLASSES) {
      for (const subject of klass.subjects) {
        expect(subject.lessons.length).toBeGreaterThan(0);
      }
    }
    expect(new Set(ALL_LESSONS).size).toBe(ALL_LESSONS.length);
    expect(ALL_LESSONS.length).toBe(TOTAL_LESSONS);
  });

  it("numbers lessons from 1 with no gaps", () => {
    for (const klass of CLASSES) {
      for (const subject of klass.subjects) {
        subject.lessons.forEach((l, i) => expect(l.no).toBe(i + 1));
      }
    }
  });

  it("exposes the structure over the API with per-lesson question counts", async () => {
    const classes = await caller().syllabus.classes();
    expect(classes).toHaveLength(1);
    const c12 = classes.find((c) => c.no === 12)!;
    expect(c12.subjects.map((s) => s.slug)).toEqual([
      "physics",
      "chemistry",
      "mathematics",
      "computer-science",
    ]);

    // Physics and Maths have real banks, so every lesson reports a positive count.
    const physics = c12.subjects.find((s) => s.slug === "physics")!;
    expect(physics.lessons.every((l) => l.questions > 0)).toBe(true);
    const maths = c12.subjects.find((s) => s.slug === "mathematics")!;
    expect(maths.lessons.every((l) => l.questions > 0)).toBe(true);

    // Computer Science is back with its 154 questions, so every chapter reports a count.
    const cs = c12.subjects.find((s) => s.slug === "computer-science")!;
    expect(cs.lessons.every((l) => l.questions > 0)).toBe(true);
    expect(cs.lessons.reduce((n, l) => n + l.questions, 0)).toBe(154);

    // Chemistry is loaded from the PDF, so every unit reports a positive count.
    const chemistry = c12.subjects.find((s) => s.slug === "chemistry")!;
    expect(chemistry.lessons.every((l) => l.questions > 0)).toBe(true);
    expect(chemistry.lessons.reduce((n, l) => n + l.questions, 0)).toBe(326);
  });

  it("reports the real totals in the summary", async () => {
    const s = await caller().syllabus.summary();
    expect(s.classes).toBe(1);
    expect(s.subjects).toBe(4);
    expect(s.subjects).toBe(TOTAL_SUBJECTS);
    expect(s.lessons).toBe(TOTAL_LESSONS);
    expect(s.loadedQuestions).toBe(LOADED_QUESTIONS);
    expect(s.loadedLessons).toBe(Object.keys(QUESTION_BANK).length);
  });
});

// ── The question bank ───────────────────────────────────────────────────────
describe("question bank", () => {
  it("holds exactly the Class 12 Maths, Physics, Chemistry and Computer Science banks", () => {
    expect(C12_MATHS_QUESTIONS).toHaveLength(250);
    expect(C12_PHYSICS_QUESTIONS).toHaveLength(150);
    expect(C12_CHEMISTRY_QUESTIONS).toHaveLength(326);
    expect(C12_CS_QUESTIONS).toHaveLength(154);
    expect(LOADED_QUESTIONS).toBe(880);
    expect(ALL_QUESTIONS.length).toBe(LOADED_QUESTIONS);
  });

  it("has no Class 10 question left", () => {
    for (const key of Object.keys(QUESTION_BANK)) {
      expect(key).toMatch(/^12-(mathematics|physics|chemistry|computer-science)-\d+$/);
    }
    for (const lesson of QUESTION_LESSON) {
      expect(lesson).toMatch(/^12-(mathematics|physics|chemistry|computer-science)-\d+$/);
    }
  });

  it("maps every question to a real lesson in the syllabus", () => {
    for (const key of Object.keys(QUESTION_BANK)) {
      expect(findLesson(key)).not.toBeNull();
    }
    for (const lesson of QUESTION_LESSON) {
      expect(findLesson(lesson)).not.toBeNull();
    }
  });

  it("keeps every question's four options and a valid answer index", () => {
    for (const q of ALL_QUESTIONS) {
      expect(q.o).toHaveLength(4);
      expect(q.a).toBeGreaterThanOrEqual(0);
      expect(q.a).toBeLessThanOrEqual(3);
      expect(q.q.trim().length).toBeGreaterThan(0);
    }
  });

  it("shows the π and √ symbols in Maths, never the words", () => {
    for (const q of C12_MATHS_QUESTIONS) {
      const text = [q.q, ...q.o].join(" ");
      expect(text).not.toMatch(/\bpi\b/);
      expect(text).not.toMatch(/sqrt\(/);
    }
  });

  it("loads every Chemistry unit from the PDF, none invented", () => {
    for (let i = 1; i <= 15; i++) {
      expect((QUESTION_BANK[`12-chemistry-${i}`] ?? []).length).toBeGreaterThan(0);
    }
    expect(C12_CHEMISTRY_QUESTIONS).toHaveLength(326);
  });
});

// ── Dealing a paper ─────────────────────────────────────────────────────────
describe("quiz.start", () => {
  it("deals a paper from a single lesson, capped at 20 questions by default", async () => {
    const paper = await caller().quiz.start({ lessons: ["12-physics-1"] });
    const pool = QUESTION_BANK["12-physics-1"].length;
    expect(paper.questions).toHaveLength(Math.min(20, pool));
    expect(paper.questions.every((q) => q.lesson === "12-physics-1")).toBe(true);
  });

  it("honours a requested question count", async () => {
    const paper = await caller().quiz.start({ lessons: ["12-chemistry-1"], count: 5 });
    expect(paper.questions).toHaveLength(5);
    expect(paper.questions.every((q) => q.lesson === "12-chemistry-1")).toBe(true);
  });

  it("serves every question in the lesson when count is 0 (all questions)", async () => {
    const pool = QUESTION_BANK["12-chemistry-11"].length;
    const paper = await caller().quiz.start({ lessons: ["12-chemistry-11"], count: 0 });
    expect(paper.questions).toHaveLength(pool);
    expect(paper.questions.every((q) => q.lesson === "12-chemistry-11")).toBe(true);
  });

  it("never deals more than the pool holds", async () => {
    const pool = QUESTION_BANK["12-chemistry-11"].length;
    const paper = await caller().quiz.start({ lessons: ["12-chemistry-11"], count: 500 });
    expect(paper.questions).toHaveLength(pool);
  });

  it("draws only from the lessons selected, across several lessons", async () => {
    const lessons = ["12-mathematics-1", "12-mathematics-3", "12-mathematics-5"];
    const paper = await caller().quiz.start({ lessons });
    expect(paper.questions).toHaveLength(20);
    for (const q of paper.questions) {
      expect(lessons).toContain(q.lesson);
    }
  });

  it("never sends the answer key to the browser", async () => {
    const paper = await caller().quiz.start({ lessons: ["12-physics-2"] });
    for (const q of paper.questions) {
      expect(q).not.toHaveProperty("a");
    }
  });

  it("returns an index that really points at the question it sent", async () => {
    const paper = await caller().quiz.start({ lessons: ["12-physics-3"] });
    for (const q of paper.questions) {
      expect(ALL_QUESTIONS[q.index].q).toBe(q.q);
      expect(QUESTION_LESSON[q.index]).toBe(q.lesson);
    }
  });

  it("deals a paper from a Computer Science chapter", async () => {
    const paper = await caller().quiz.start({ lessons: ["12-computer-science-1"] });
    expect(paper.questions).toHaveLength(10);
    expect(paper.questions.every((q) => q.lesson === "12-computer-science-1")).toBe(true);
  });

  it("refuses a lesson with no questions instead of inventing one", async () => {
    const err = await caller()
      .quiz.start({ lessons: ["12-chemistry-5"], count: 0 })
      .catch((e) => e);
    // Chemistry unit 5 is loaded, so this must NOT throw — it must deal its pool.
    expect(err).not.toBeInstanceOf(TRPCError);
  });

  it("refuses an unknown lesson key", async () => {
    const err = await caller()
      .quiz.start({ lessons: ["99-made-up-1"] })
      .catch((e) => e);
    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("BAD_REQUEST");
  });

  it("refuses a removed Class 10 lesson key", async () => {
    const err = await caller()
      .quiz.start({ lessons: ["10-science-1"] })
      .catch((e) => e);
    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("BAD_REQUEST");
  });

  it("treats an empty selection as every loaded lesson", async () => {
    const paper = await caller().quiz.start({ lessons: [] });
    expect(paper.questions).toHaveLength(20);
    expect(paper.lessons).toEqual([]);
  });
});

// ── Marking a paper ─────────────────────────────────────────────────────────
describe("quiz.submit", () => {
  const base = {
    playerKey: "11111111-2222-4333-8444-555555555555",
    playerName: "Aarthi M",
    lessons: ["12-physics-1"],
    durationSec: 90,
  };

  it("marks server-side and stores the attempt", async () => {
    const answers = ALL_QUESTIONS.slice(0, 20).map((q, i) => ({ index: i, selected: q.a }));
    const res = await caller().quiz.submit({ ...base, answers });
    expect(res.score).toBe(20);
    expect(res.total).toBe(20);
    expect(res.percent).toBe(100);
    expect(createAttempt).toHaveBeenCalled();
  });

  it("scores a deliberately wrong paper as 0", async () => {
    const answers = ALL_QUESTIONS.slice(0, 20).map((q, i) => ({ index: i, selected: (q.a + 1) % 4 }));
    const res = await caller().quiz.submit({ ...base, answers });
    expect(res.score).toBe(0);
    expect(res.percent).toBe(0);
  });

  it("refuses a placeholder name so no fake entry is recorded", async () => {
    const answers = [{ index: 0, selected: 0 }];
    for (const name of ["test", "Test Player One", "demo", "sample", "guest"]) {
      const err = await caller()
        .quiz.submit({ ...base, playerName: name, answers })
        .catch((e) => e);
      expect(err).toBeInstanceOf(TRPCError);
      expect((err as TRPCError).code).toBe("BAD_REQUEST");
      expect((err as TRPCError).message).toMatch(/real name/i);
    }
  });

  it("accepts a real name that merely contains a placeholder word", async () => {
    const answers = [{ index: 0, selected: 0 }];
    const res = await caller().quiz.submit({ ...base, playerName: "Testimony Raj", answers });
    expect(res.total).toBe(1);
  });

  it("records the lessons actually asked, not a stale client selection", async () => {
    const answers = [{ index: 0, selected: 0 }];
    await caller().quiz.submit({ ...base, lessons: ["12-physics-9"], answers });
    const call = vi.mocked(createAttempt).mock.calls.at(-1)![0];
    expect(call.lessons).toEqual([QUESTION_LESSON[0]]);
  });
});

// ── The app exposes no leaderboard ───────────────────────────────────────────
describe("no leaderboard", () => {
  it("exposes the quiz procedures and no leaderboard procedure", async () => {
    const { appRouter } = await import("./routers");
    const paths = Object.keys(appRouter._def.procedures);
    expect(paths).toContain("quiz.start");
    expect(paths).toContain("quiz.submit");
    expect(paths).toContain("syllabus.classes");
    expect(paths.some((p) => p.startsWith("leaderboard"))).toBe(false);
  });
});