/**
 * Tamil Nadu State Board — Higher Secondary Second Year (+2) Public
 * Examination, March 2027.
 *
 * Dates as announced by the Directorate of Government Examinations (DGE),
 * Tamil Nadu on 14 October 2026: theory papers run 3 – 29 March 2027 and
 * practicals 8 – 18 February 2027. Every paper is written 10:00 a.m. –
 * 1:15 p.m.
 *
 * India has a single time zone and no daylight saving, so IST is always
 * UTC+5:30. The instants below are therefore written directly in UTC
 * (10:00 a.m. IST = 04:30 UTC) and never need a timezone library or the
 * browser's own zone: every student sees the same deadline.
 *
 * Per-subject dates are deliberately NOT encoded here. Public sources
 * disagree about several of them, so the app only states what the DGE
 * announcement itself fixes — the window, the daily timing, and that the
 * first paper is Tamil and other languages on 3 March.
 */
export const TN_HSC_EXAM = {
  name: "Tamil Nadu HSC (+2) Public Exam 2027",
  board: "Tamil Nadu State Board",
  /** First paper: 3 March 2027, 10:00 a.m. IST. */
  firstPaperIso: "2027-03-03T04:30:00.000Z",
  /** Last paper: 29 March 2027, 10:00 a.m. IST. */
  lastPaperIso: "2027-03-29T04:30:00.000Z",
  firstPaperLabel: "3 March 2027",
  lastPaperLabel: "29 March 2027",
  firstPaperNote: "Tamil and other language papers",
  theoryWindow: "3 – 29 Mar 2027",
  practicalWindow: "8 – 18 Feb 2027",
  dailyTiming: "10:00 a.m. – 1:15 p.m.",
  sourceLabel: "Dates as announced by the DGE, Tamil Nadu",
  sourceUrl: "https://dge.tn.gov.in",
} as const;

export const EXAM_START_MS = Date.parse(TN_HSC_EXAM.firstPaperIso);
export const EXAM_END_MS = Date.parse(TN_HSC_EXAM.lastPaperIso);

export type ExamPhase = "before" | "running" | "over";

export interface Countdown {
  phase: ExamPhase;
  /** What the numbers are counting down to: the first paper, or the last. */
  target: "first" | "last";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Milliseconds left to `target`, never negative. */
  remainingMs: number;
}

const DAY = 86_400_000;

/**
 * Pure, clock-free countdown maths so it can be unit tested and so the
 * component never has to reason about dates itself.
 *
 * Before the exam it counts to the first paper; during the exam window it
 * counts to the last paper; afterwards everything reads zero.
 */
export function countdownTo(nowMs: number, startMs = EXAM_START_MS, endMs = EXAM_END_MS): Countdown {
  const phase: ExamPhase = nowMs < startMs ? "before" : nowMs <= endMs ? "running" : "over";
  const target = phase === "before" ? "first" : "last";
  const remainingMs = Math.max(0, (target === "first" ? startMs : endMs) - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);

  return {
    phase,
    target,
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    remainingMs,
  };
}

/** Whole days from `nowMs` to the first paper, for one-line summaries. */
export function daysToFirstPaper(nowMs: number, startMs = EXAM_START_MS): number {
  return Math.max(0, Math.ceil((startMs - nowMs) / DAY));
}
