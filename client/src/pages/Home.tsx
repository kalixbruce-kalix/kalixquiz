import { Link } from "wouter";
import Layout from "@/components/Layout";
import ExamCountdown from "@/components/ExamCountdown";
import { trpc } from "@/_core/trpc";
import { usePlayer } from "@/lib/player";
import { CLASSES, TOTAL_LESSONS, TOTAL_SUBJECTS } from "../../../shared/syllabus";
import { LOADED_QUESTIONS } from "../../../shared/questions";

const FEATURES = [
  {
    title: "One mark, one question",
    body: "Every question is worth exactly 1 mark — nothing weighted, nothing padded. Twenty questions per paper.",
  },
  {
    title: "Pick any lessons",
    body: "Choose a subject, then tick as many lessons as you like. The paper is drawn only from the lessons you chose.",
  },
  {
    title: "No sign-up, just a name",
    body: "Type your name and pick your class. No email, no password — your name and scores are saved so you can track your progress.",
  },
  {
    title: "Class 12 · Physics, Chemistry, Maths, Computer Science",
    body: "The main reason is, students must not miss single mark in one marks. Also it will increase the cut off",
  },
];

export default function Home() {
  const { player } = usePlayer();
  const summary = trpc.syllabus.summary.useQuery();

  return (
    <Layout>
      {/* Tamil Nadu +2 public exam countdown — first thing a student sees */}
      <ExamCountdown />

      {/* Hero */}
      <section className="grid-glow border-b border-border/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <span className="size-1.5 rounded-full bg-accent" />
              Samacheer Kalvi · Tamil Nadu State Board · Class 12
            </span>

            <p className="mt-3 text-sm font-medium text-muted-foreground">Made by Josephine</p>
            <p className="mt-1 text-sm font-medium text-muted-foreground">
              Created By Monish D.K , XII D
            </p>

            <h1 className="mt-6 text-4xl font-bold leading-[1.05] sm:text-6xl">
              PCM <span className="text-primary">one mark test</span>
            </h1>

            <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
              One-mark tests for Class 12 Physics, Chemistry, Mathematics and Computer Science. Type
              your name, pick your subject and lessons, get marked instantly — and track every paper
              you take.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={player ? "/quiz" : "/login"}
                className="rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-xl shadow-primary/30 transition-transform hover:-translate-y-0.5 hover:bg-primary/90"
              >
                {player ? "Take a test" : "Start your first test"}
              </Link>
              <Link
                to="/progress"
                className="rounded-xl border border-border bg-card/60 px-6 py-3.5 text-base font-semibold transition-colors hover:bg-secondary"
              >
                My progress
              </Link>
            </div>

            <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-card/50 px-4 py-3">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Classes</dt>
                <dd className="num-tabular mt-1 font-display text-2xl font-semibold">{CLASSES.length}</dd>
              </div>
              <div className="rounded-xl border border-border bg-card/50 px-4 py-3">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Subjects</dt>
                <dd className="num-tabular mt-1 font-display text-2xl font-semibold">
                  {summary.data?.subjects ?? TOTAL_SUBJECTS}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-card/50 px-4 py-3">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Lessons</dt>
                <dd className="num-tabular mt-1 font-display text-2xl font-semibold">
                  {summary.data?.lessons ?? TOTAL_LESSONS}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-card/50 px-4 py-3">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Questions</dt>
                <dd className="num-tabular mt-1 font-display text-2xl font-semibold">
                  {summary.data?.loadedQuestions ?? LOADED_QUESTIONS}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold sm:text-3xl">How it works</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-card/60 p-6 transition-colors hover:border-primary/40"
            >
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Syllabus */}
      <section className="border-t border-border/60 bg-card/20">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">The syllabus</h2>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                Every subject and lesson for Class 12, exactly as the Samacheer Kalvi textbooks
                number them. Lessons marked{" "}
                <span className="font-medium text-foreground">Questions not loaded yet</span> have no
                question bank yet — nothing is invented to fill them.
              </p>
            </div>
            <Link to="/quiz" className="text-sm font-medium text-primary hover:underline">
              Pick lessons →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {CLASSES.map((klass) => {
              const lessonCount = klass.subjects.reduce((n, s) => n + s.lessons.length, 0);
              return (
                <div key={klass.no} className="rounded-2xl border border-border bg-card/60 p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold">{klass.label}</h3>
                    <span className="rounded-full border border-border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {klass.stage}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {klass.subjects.length} subjects · {lessonCount} lessons
                  </p>

                  <ul className="mt-4 space-y-1.5">
                    {klass.subjects.map((s) => (
                      <li key={s.slug}>
                        <Link
                          to={`/quiz?class=${klass.no}&subject=${s.slug}`}
                          className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-secondary/60"
                        >
                          <span className="min-w-0 flex-1 font-medium leading-snug break-words">{s.name}</span>
                          <span className="num-tabular shrink-0 text-xs text-muted-foreground">
                            {s.lessons.length}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
}
