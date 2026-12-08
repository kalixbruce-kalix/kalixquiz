import { describe, expect, it } from "vitest";
import {
  countdownTo,
  daysToFirstPaper,
  EXAM_END_MS,
  EXAM_START_MS,
  TN_HSC_EXAM,
} from "./examCountdown";

const at = (iso: string) => Date.parse(iso);

describe("TN HSC exam dates", () => {
  it("first paper is 3 March 2027 at 10:00 a.m. IST", () => {
    expect(new Date(EXAM_START_MS).toISOString()).toBe("2027-03-03T04:30:00.000Z");
  });

  it("last paper is 29 March 2027 at 10:00 a.m. IST", () => {
    expect(new Date(EXAM_END_MS).toISOString()).toBe("2027-03-29T04:30:00.000Z");
  });

  it("states the announced windows and daily timing", () => {
    expect(TN_HSC_EXAM.theoryWindow).toBe("3 – 29 Mar 2027");
    expect(TN_HSC_EXAM.dailyTiming).toBe("10:00 a.m. – 1:15 p.m.");
  });
});

describe("countdownTo", () => {
  it("counts to the first paper before the exam", () => {
    const c = countdownTo(at("2027-03-01T04:30:00.000Z"));
    expect(c.phase).toBe("before");
    expect(c.target).toBe("first");
    expect(c.days).toBe(2);
    expect(c.hours).toBe(0);
    expect(c.minutes).toBe(0);
    expect(c.seconds).toBe(0);
  });

  it("splits a partial day into days/hours/minutes/seconds", () => {
    // 1 day, 2 hours, 3 minutes and 4 seconds before the first paper.
    const now = EXAM_START_MS - (86_400_000 + 7_384_000);
    const c = countdownTo(now);
    expect(c.days).toBe(1);
    expect(c.hours).toBe(2);
    expect(c.minutes).toBe(3);
    expect(c.seconds).toBe(4);
  });

  it("counts to the last paper once the exam has started", () => {
    const c = countdownTo(at("2027-03-10T04:30:00.000Z"));
    expect(c.phase).toBe("running");
    expect(c.target).toBe("last");
    expect(c.days).toBe(19);
    expect(c.remainingMs).toBe(EXAM_END_MS - at("2027-03-10T04:30:00.000Z"));
  });

  it("treats the first paper moment as the start of the window", () => {
    expect(countdownTo(EXAM_START_MS).phase).toBe("running");
  });

  it("reads zero and reports the exam over after the last paper", () => {
    const c = countdownTo(EXAM_END_MS + 1000);
    expect(c.phase).toBe("over");
    expect(c.days).toBe(0);
    expect(c.hours).toBe(0);
    expect(c.minutes).toBe(0);
    expect(c.seconds).toBe(0);
    expect(c.remainingMs).toBe(0);
  });

  it("never returns a negative remainder", () => {
    expect(countdownTo(at("2030-01-01T00:00:00.000Z")).remainingMs).toBe(0);
  });
});

describe("daysToFirstPaper", () => {
  it("rounds a partial day up, so the day before the exam reads 1", () => {
    expect(daysToFirstPaper(EXAM_START_MS - 3_600_000)).toBe(1);
  });

  it("is exact at a whole number of days", () => {
    expect(daysToFirstPaper(EXAM_START_MS - 10 * 86_400_000)).toBe(10);
  });

  it("floors at zero once the exam has started", () => {
    expect(daysToFirstPaper(EXAM_START_MS)).toBe(0);
    expect(daysToFirstPaper(EXAM_END_MS)).toBe(0);
  });
});
