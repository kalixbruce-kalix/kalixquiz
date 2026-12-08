import { Link } from "wouter";
import Layout from "@/components/Layout";
import { trpc } from "@/_core/trpc";
import { usePlayer } from "@/lib/player";
import { findLesson, lessonsShort, parseLessonKeys } from "../../../shared/syllabus";
import { cn } from "@/lib/utils";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="num-tabular mt-2 font-display text-3xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function Progress() {
  const { player, ready } = usePlayer();
  const key = player?.key ?? "";
  const enabled = ready && Boolean(player);

  const stats = trpc.attempts.stats.useQuery({ playerKey: key }, { enabled });
  const mine = trpc.attempts.mine.useQuery({ playerKey: key }, { enabled });
  const utils = trpc.useUtils();
  const remove = trpc.attempts.remove.useMutation({
    onSuccess: async () => {
      await utils.attempts.mine.invalidate();
      await utils.attempts.stats.invalidate();
    },
  });

  const s = stats.data;
  const attempts = mine.data ?? [];

  return (
    <Layout>
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">My progress</h1>
            <p className="mt-2 text-muted-foreground">
              {player ? `${player.name} · ` : ""}every paper taken in this browser, and where you are
              improving.
            </p>
          </div>
          <Link
            to="/quiz"
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25"
          >
            Take another test
          </Link>
        </div>

        {!ready || stats.isLoading ? (
          <p className="mt-10 text-sm text-muted-foreground">Loading your results…</p>
        ) : !player ? (
          <div className="mt-8 rounded-2xl border border-border bg-card/60 p-10 text-center">
            <p className="font-display text-xl font-semibold">No name saved in this browser yet.</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Type your name when you start a test and your scores, best mark and per-lesson accuracy
              all appear here.
            </p>
            <Link
              to="/quiz"
              className="mt-6 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Take your first test
            </Link>
          </div>
        ) : !s || s.tests === 0 ? (
          <div className="mt-8 rounded-2xl border border-border bg-card/60 p-10 text-center">
            <p className="font-display text-xl font-semibold">
              {player.name} has not taken a test yet.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Your scores, best mark and per-lesson accuracy all appear here once you finish your first
              paper. Twenty questions, one mark each.
            </p>
            <Link
              to="/quiz"
              className="mt-6 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Take your first test
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Tests taken" value={String(s.tests)} />
              <Stat label="Best score" value={`${s.best}%`} hint="highest percentage in one paper" />
              <Stat label="Average" value={`${s.average}%`} hint="across every paper" />
              <Stat
                label="Marks earned"
                value={`${s.totalCorrect}/${s.totalAsked}`}
                hint="one mark per correct answer"
              />
            </div>

            {/* Per-lesson accuracy */}
            <h2 className="mt-12 text-2xl font-semibold">Accuracy by lesson</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A paper drawn from several lessons counts towards each of them.
            </p>
            <div className="mt-4 space-y-2.5">
              {s.lessons.map((c) => {
                const found = findLesson(c.lesson);
                return (
                  <div key={c.lesson} className="rounded-xl border border-border bg-card/60 px-4 py-3">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0 flex-1 font-medium leading-snug break-words">
                        {found ? (
                          <>
                            <span className="num-tabular mr-2 text-muted-foreground">
                              {found.klass.no} {found.subject.short} {found.lesson.no}
                            </span>
                            {found.lesson.title}
                          </>
                        ) : (
                          c.lesson
                        )}
                      </span>
                      <span className="num-tabular shrink-0 font-semibold">
                        {c.correct}/{c.asked} · {c.percent}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          c.percent >= 80
                            ? "bg-accent"
                            : c.percent >= 50
                              ? "bg-foreground/70"
                              : "bg-destructive",
                        )}
                        style={{ width: `${c.percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* History */}
            <h2 className="mt-12 text-2xl font-semibold">Your papers</h2>
            <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card/60">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border/70 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">When</th>
                    <th className="px-4 py-3 font-medium">Lessons</th>
                    <th className="px-4 py-3 text-right font-medium">Score</th>
                    <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Time</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {attempts.map((a) => {
                    const list = parseLessonKeys(a.lessons);
                    return (
                      <tr key={a.id} className="hover:bg-secondary/40">
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(a.createdAt).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                          })}
                        </td>
                        <td className="px-4 py-3">{lessonsShort(list)}</td>
                        <td className="num-tabular px-4 py-3 text-right font-bold">
                          {a.score}
                          <span className="text-muted-foreground">/{a.total}</span>
                        </td>
                        <td className="num-tabular hidden px-4 py-3 text-right text-muted-foreground sm:table-cell">
                          {Math.floor(a.durationSec / 60)}m {a.durationSec % 60}s
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={`/result/${a.id}`}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            Review
                          </Link>
                          <button
                            onClick={() => remove.mutate({ id: a.id, playerKey: key })}
                            className="ml-3 text-xs font-medium text-muted-foreground hover:text-destructive"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
