import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  countdownTo,
  EXAM_START_MS,
  TN_HSC_EXAM,
  type Countdown,
} from "../../../shared/examCountdown";

const TICK_MS = 1000;

/** One tick a second; starts after mount so the first paint is never stale. */
function useCountdown(): { countdown: Countdown; now: number } {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  return { countdown: countdownTo(now), now };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/60 px-3 py-2 text-center sm:px-4 sm:py-2.5">
      <span className="num-tabular block font-display text-2xl font-bold leading-none text-foreground sm:text-3xl">
        {value}
      </span>
      <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

export default function ExamCountdown({ className }: { className?: string }) {
  const { countdown, now } = useCountdown();

  const headline =
    countdown.phase === "over"
      ? "Exam window is over"
      : countdown.target === "first"
        ? "Time left for the first paper"
        : "Papers are on — time left for the last paper";

  const daysLine =
    countdown.phase === "over"
      ? `The ${TN_HSC_EXAM.name} ran ${TN_HSC_EXAM.firstPaperLabel} to ${TN_HSC_EXAM.lastPaperLabel}.`
      : countdown.phase === "before"
        ? `${countdown.days} ${countdown.days === 1 ? "day" : "days"} to go · first paper ${TN_HSC_EXAM.firstPaperLabel}`
        : `${countdown.days} ${countdown.days === 1 ? "day" : "days"} until the final paper on ${TN_HSC_EXAM.lastPaperLabel}`;

  return (
    <section
      aria-label={`Countdown to the ${TN_HSC_EXAM.name}`}
      className={cn(
        "mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6",
        className,
      )}
    >
      <div className="relative">
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                {countdown.phase === "over" ? "Closed" : "Countdown"}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {TN_HSC_EXAM.board} · Class 12
              </span>
            </div>

            <h2 className="mt-3 font-display text-lg font-semibold leading-tight sm:text-xl">
              {TN_HSC_EXAM.name}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{headline}</p>

            <p className="num-tabular mt-2 text-sm font-medium text-foreground">{daysLine}</p>
          </div>

          <div className="w-full sm:w-auto">
            <div className="grid grid-cols-4 gap-2">
              <Unit value={pad(countdown.days)} label="Days" />
              <Unit value={pad(countdown.hours)} label="Hrs" />
              <Unit value={pad(countdown.minutes)} label="Min" />
              <Unit value={pad(countdown.seconds)} label="Sec" />
            </div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground sm:text-right">
              {countdown.phase === "over"
                ? "All theory papers finished"
                : `Every paper, ${TN_HSC_EXAM.dailyTiming} IST`}
            </p>
          </div>
        </div>

        <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
          <span>
            Theory <span className="font-medium text-foreground">{TN_HSC_EXAM.theoryWindow}</span>
          </span>
          <span>
            Practical <span className="font-medium text-foreground">{TN_HSC_EXAM.practicalWindow}</span>
          </span>
          <span className="hidden sm:inline">
            Every paper <span className="font-medium text-foreground">{TN_HSC_EXAM.dailyTiming}</span>
          </span>
          <a
            href={TN_HSC_EXAM.sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="ml-auto underline decoration-border underline-offset-2 transition-colors hover:text-foreground"
          >
            {TN_HSC_EXAM.sourceLabel}
          </a>
          <span className="sr-only">
            Countdown computed from {new Date(EXAM_START_MS).toISOString()}
            {` `}
            and rendered at {new Date(now).toISOString()}
          </span>
        </div>
      </div>
    </section>
  );
}
