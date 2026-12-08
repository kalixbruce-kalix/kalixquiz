import { Link, useParams } from "wouter";
import Layout from "@/components/Layout";
import { trpc } from "@/_core/trpc";
import { usePlayer } from "@/lib/player";
import { ALL_QUESTIONS } from "../../../shared/questions";
import { findLesson, lessonsLabel, parseLessonKeys } from "../../../shared/syllabus";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

function verdict(percent: number) {
  if (percent === 100) return { label: "Perfect paper", tone: "text-accent" };
  if (percent >= 80) return { label: "Strong score", tone: "text-accent" };
  if (percent >= 50) return { label: "Solid effort", tone: "text-primary" };
  return { label: "Keep practising", tone: "text-destructive" };
}

export default function Result() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const { player, ready } = usePlayer();
  const result = trpc.attempts.get.useQuery(
    { id, playerKey: player?.key ?? "" },
    { enabled: Boolean(id) && ready && Boolean(player) },
  );

  if (!ready || result.isLoading) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">Marking…</div>
      </Layout>
    );
  }

  if (!player || result.isError || !result.data) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <p className="font-display text-xl font-semibold">That result is not available.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Results are tied to the browser that took the test. If you cleared your browser data or
            opened this link on another device, the paper cannot be shown.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/quiz"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Take a test
            </Link>
            <Link
              to="/progress"
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-secondary"
            >
              My progress
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const { attempt, answers } = result.data;
  const v = verdict(attempt.percent);
  const mins = Math.floor(attempt.durationSec / 60);
  const secs = attempt.durationSec % 60;
  const lessons = parseLessonKeys(attempt.lessons);

  return (
    <Layout>
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Score card */}
        <div className="grid-glow overflow-hidden rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Your score</p>
          <p className="num-tabular mt-3 font-display text-6xl font-bold leading-none sm:text-7xl">
            {attempt.score}
            <span className="text-3xl text-muted-foreground sm:text-4xl">/{attempt.total}</span>
          </p>
          <p className={cn("mt-3 font-display text-lg font-semibold", v.tone)}>{v.label}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {attempt.percent}% · {lessonsLabel(lessons)} · {mins}m {secs}s
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Saved as <span className="font-medium text-foreground">{attempt.playerName}</span>
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={lessons.length ? `/quiz?lessons=${lessons.join(",")}` : "/quiz"}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25"
            >
              Retake this paper
            </Link>
            <Link
              to="/progress"
              className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold hover:bg-secondary"
            >
              My progress
            </Link>
          </div>
        </div>

        {/* Review */}
        <h2 className="mt-12 text-2xl font-semibold">Question review</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Your answer against the correct one, for every question in this paper.
        </p>

        <ol className="mt-5 space-y-3">
          {answers.map((a, i) => {
            const question = ALL_QUESTIONS[a.questionIndex];
            if (!question) return null;
            return (
              <li
                key={a.id}
                className={cn(
                  "rounded-2xl border bg-card/60 p-5",
                  a.correct ? "border-accent/40" : "border-destructive/40",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "num-tabular mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg text-xs font-bold",
                      a.correct ? "bg-accent/20 text-accent" : "bg-destructive/20 text-destructive",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug sm:text-[15px]">{question.q}</p>
                    <div className="mt-3 grid gap-1.5 text-sm">
                      <p className={a.correct ? "text-accent" : "text-destructive"}>
                        <span className="text-muted-foreground">Your answer: </span>
                        {LETTERS[a.selected]}) {question.o[a.selected]}
                      </p>
                      {!a.correct && (
                        <p className="text-accent">
                          <span className="text-muted-foreground">Correct: </span>
                          {LETTERS[question.a]}) {question.o[question.a]}
                        </p>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {(() => {
                        const found = findLesson(a.lesson);
                        return found
                          ? `${found.klass.label} ${found.subject.name} · Ch ${found.lesson.no} · ${found.lesson.title}`
                          : "1 mark";
                      })()}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Layout>
  );
}
