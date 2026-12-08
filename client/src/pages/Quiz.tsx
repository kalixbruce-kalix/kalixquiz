import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import Layout from "@/components/Layout";
import { trpc } from "@/_core/trpc";
import { usePlayer, SUPPORTED_CLASS } from "@/lib/player";
import { CLASSES, findLesson, lessonsLabel } from "../../../shared/syllabus";
import { isPlaceholderName, PLACEHOLDER_NAME_MESSAGE } from "../../../shared/names";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Read `?class=12&subject=physics&lessons=key1,key2` into a starting state. */
function initialFromSearch(search: string) {
  const params = new URLSearchParams(search);
  const classNo = Number(params.get("class") ?? 0);
  const subject = params.get("subject") ?? "";
  const rawLessons = params.get("lessons");
  const lessons = rawLessons
    ? rawLessons
        .split(",")
        .map((s) => s.trim())
        .filter((s) => findLesson(s))
    : [];
  return {
    classNo: CLASSES.some((c) => c.no === classNo) ? classNo : SUPPORTED_CLASS,
    subject,
    lessons,
  };
}

export default function Quiz() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const { player, ready, setName } = usePlayer();

  const initial = useMemo(() => initialFromSearch(search), [search]);

  const [name, setNameInput] = useState("");
  const [section, setSection] = useState("");
  const [classNo, setClassNo] = useState<number>(initial.classNo);
  const [subjectSlug, setSubjectSlug] = useState<string>(initial.subject);
  const [selected, setSelected] = useState<string[]>(initial.lessons);
  // How many questions to answer. 0 means "all of them", -1 means the typed
  // box is empty (nothing chosen yet).
  const [count, setCount] = useState<number>(20);
  // What is actually in the number box, kept as text so it can be cleared while
  // typing without the field snapping back to a number.
  const [countText, setCountText] = useState<string>("20");
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const startedAt = useRef<number>(0);

  const syllabus = trpc.syllabus.classes.useQuery();

  // Prefill the name box with the name this browser already saved, and open on
  // the class the player picked at login.
  useEffect(() => {
    if (player) {
      setNameInput(player.name);
      setSection(player.section);
      setClassNo(player.classNo);
    }
  }, [player]);

  const klass = useMemo(
    () => syllabus.data?.find((c) => c.no === classNo) ?? null,
    [syllabus.data, classNo],
  );

  // Default the subject to the first one in the class once the syllabus loads.
  useEffect(() => {
    if (!klass) return;
    if (!klass.subjects.some((s) => s.slug === subjectSlug)) {
      setSubjectSlug(klass.subjects[0]?.slug ?? "");
    }
  }, [klass, subjectSlug]);

  const subject = useMemo(
    () => klass?.subjects.find((s) => s.slug === subjectSlug) ?? null,
    [klass, subjectSlug],
  );

  // Drop any selection that is not in the current subject.
  useEffect(() => {
    if (!subject) return;
    const valid = new Set(subject.lessons.map((l) => l.key));
    setSelected((prev) => prev.filter((k) => valid.has(k)));
  }, [subject]);

  // "All lessons" (an empty tick-list) means every lesson of the CHOSEN SUBJECT.
  // Sending [] would let the server read it as "every lesson in the app" and
  // deal questions from other subjects.
  const paperLessons = useMemo(
    () => (selected.length === 0 ? (subject?.lessons ?? []).map((l) => l.key) : selected),
    [selected, subject],
  );

  const paper = trpc.quiz.start.useQuery(
    { lessons: paperLessons, count: count < 0 ? 0 : count },
    { enabled: started, refetchOnWindowFocus: false, staleTime: Infinity, gcTime: 0 },
  );
  const submit = trpc.quiz.submit.useMutation();
  const utils = trpc.useUtils();

  const questions = paper.data?.questions ?? [];
  const current = questions[step];

  // Timer
  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [started]);

  // Reset the answer sheet whenever a new paper arrives.
  useEffect(() => {
    if (paper.data) {
      setPicked(new Array(paper.data.questions.length).fill(null));
      setStep(0);
      startedAt.current = Date.now();
      setElapsed(0);
    }
  }, [paper.data]);

  const answeredCount = useMemo(() => picked.filter((p) => p !== null).length, [picked]);

  const poolSize = useMemo(() => {
    if (!subject) return 0;
    const lessons = selected.length === 0 ? subject.lessons : subject.lessons.filter((l) => selected.includes(l.key));
    return lessons.reduce((sum, l) => sum + l.questions, 0);
  }, [subject, selected]);

  const loadedInSubject = useMemo(
    () => (subject ? subject.lessons.filter((l) => l.questions > 0).length : 0),
    [subject],
  );

  function toggle(key: string) {
    setSelected((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  }

  // Preset buttons and the All-questions button keep the typed box in step.
  function pickPreset(n: number) {
    setCount(n);
    setCountText(String(n));
  }

  function pickAll() {
    setCount(0);
    setCountText("");
  }

  // Typing a number: digits only, at most 4 of them. An empty box is -1, which
  // blocks the start rather than silently meaning "all".
  function onCountInput(raw: string) {
    const digits = raw.replace(/[^0-9]/g, "").slice(0, 4);
    setCountText(digits);
    setCount(digits === "" ? -1 : Number(digits));
  }

  // What the paper will actually hold: 0 = the whole pool, a typed number is
  // capped at the pool so the summary never promises more than exists.
  const effectiveCount = count === 0 ? poolSize : Math.min(count, poolSize || count);

  function begin() {
    setError(null);
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Enter a name of at least 2 characters so your scores can be saved.");
      return;
    }
    if (isPlaceholderName(trimmed)) {
      setError(PLACEHOLDER_NAME_MESSAGE);
      return;
    }
    if (section.trim().length === 0) {
      setError("Enter your section, e.g. A, B, C or D.");
      return;
    }
    if (poolSize === 0) {
      setError(
        "The lessons you picked have no questions loaded yet. Pick a lesson that has questions — Class 12 Physics, Chemistry, Mathematics and Computer Science are loaded.",
      );
      return;
    }
    if (count < 0) {
      setError("Type how many questions you want, or pick All questions.");
      return;
    }
    if (count === 0 && poolSize === 0) {
      setError("Pick a lesson with questions loaded first.");
      return;
    }
    setName(trimmed, classNo, section);
    setStarted(true);
  }

  async function finish(finalPicked: (number | null)[]) {
    const answers = finalPicked
      .map((sel, i) => ({ index: questions[i].index, selected: sel }))
      .filter((a): a is { index: number; selected: number } => a.selected !== null);

    if (answers.length === 0) {
      setError("Answer at least one question before finishing.");
      return;
    }
    if (!player) {
      setError("Your name was not saved — please enter it again.");
      setStarted(false);
      return;
    }

    try {
      const res = await submit.mutateAsync({
        playerKey: player.key,
        playerName: player.name,
        classNo: player.classNo,
        section: player.section,
        // "All lessons" means every lesson of the CHOSEN SUBJECT, never every
        // lesson in the app — an empty list would otherwise pull in other
        // subjects' questions.
        lessons: paperLessons,
        durationSec: Math.max(1, Math.floor((Date.now() - startedAt.current) / 1000)),
        answers,
      });
      await utils.attempts.mine.invalidate();
      await utils.attempts.stats.invalidate();
      navigate(`/result/${res.attemptId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit your paper.");
    }
  }

  function choose(option: number) {
    if (!current) return;
    const next = [...picked];
    next[step] = option;
    setPicked(next);

    // One question at a time, no going back: advance (or finish) immediately.
    if (step + 1 < questions.length) {
      window.setTimeout(() => setStep(step + 1), 180);
    } else {
      window.setTimeout(() => void finish(next), 220);
    }
  }

  // ── Setup: name + subject + lesson selection ───────────────────────────────
  if (!started) {
    return (
      <Layout>
        <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
          <h1 className="text-3xl font-bold sm:text-4xl">Take a one-mark test</h1>
          <p className="mt-2 text-muted-foreground">
            1 mark each. Pick a subject, then tick as many lessons as you like — the paper is drawn
            from exactly those. Choose how many questions you want, or answer every question in the
            lessons you picked.
          </p>

          {/* Name */}
          <div className="mt-8 rounded-2xl border border-border bg-card/60 p-5">
            <label htmlFor="player-name" className="text-sm font-semibold">
              Your name
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              No account, no password — just type it and play. Your scores are saved in this browser.
            </p>
            <input
              id="player-name"
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") begin();
              }}
              maxLength={24}
              placeholder="e.g. Aarthi"
              autoComplete="nickname"
              className="mt-3 h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <label htmlFor="player-section" className="mt-4 block text-sm font-semibold">
              Section
            </label>
            <input
              id="player-section"
              value={section}
              onChange={(e) => setSection(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") begin();
              }}
              maxLength={8}
              placeholder="e.g. D"
              autoComplete="off"
              className="mt-2 h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm uppercase outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {klass ? `${klass.label} · ${klass.stage}` : "Class 12"} —{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">
                change name or class
              </Link>
            </p>
          </div>

          {/* Subject */}
          <div className="mt-6">
            <h2 className="text-sm font-semibold">Subject</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {(klass?.subjects ?? []).map((s) => {
                const loaded = s.lessons.filter((l) => l.questions > 0).length;
                return (
                  <button
                    key={s.slug}
                    onClick={() => {
                      setSubjectSlug(s.slug);
                      setSelected([]);
                    }}
                    aria-pressed={subjectSlug === s.slug}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors",
                      subjectSlug === s.slug
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-card/60 text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {s.name}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                        loaded > 0 ? "bg-accent/20 text-accent" : "bg-secondary text-muted-foreground",
                      )}
                    >
                      {loaded > 0 ? `${loaded} loaded` : "not loaded"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lessons — multi-select */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Lessons</h2>
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setSelected([])}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-semibold transition-colors",
                    selected.length === 0
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border text-muted-foreground hover:bg-secondary",
                  )}
                >
                  All lessons
                </button>
                <button
                  onClick={() => setSelected((subject?.lessons ?? []).map((l) => l.key))}
                  className="rounded-lg border border-border px-2.5 py-1 font-semibold text-muted-foreground transition-colors hover:bg-secondary"
                >
                  Select all
                </button>
                <button
                  onClick={() => setSelected([])}
                  className="rounded-lg border border-border px-2.5 py-1 font-semibold text-muted-foreground transition-colors hover:bg-secondary"
                >
                  Clear
                </button>
              </div>
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              {selected.length === 0
                ? `Nothing ticked — the paper will be drawn from all ${subject?.lessons.length ?? 0} lessons of ${subject?.name ?? "this subject"}.`
                : `${selected.length} lesson${selected.length === 1 ? "" : "s"} selected · ${poolSize} question${poolSize === 1 ? "" : "s"} in the pool`}
            </p>

            {loadedInSubject === 0 && (
              <div className="mt-3 rounded-xl border border-dashed border-border bg-card/40 px-4 py-3">
                <p className="text-sm font-medium">Questions not loaded yet for {subject?.name}.</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  The lessons below are the real Samacheer Kalvi chapters, listed so you can see the
                  structure. Their question banks have not been added — nothing is invented to fill
                  them. Class 12 Physics, Chemistry, Mathematics and Computer Science are loaded.
                </p>
              </div>
            )}

            <div className="mt-3 grid gap-2 lg:grid-cols-2">
              {(subject?.lessons ?? []).map((l) => {
                const on = selected.includes(l.key);
                const has = l.questions > 0;
                return (
                  <button
                    key={l.key}
                    onClick={() => toggle(l.key)}
                    aria-pressed={on}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                      on
                        ? "border-primary bg-primary/15"
                        : "border-border bg-card/60 hover:border-primary/40",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border text-[11px] font-bold",
                        on
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-transparent",
                      )}
                    >
                      ✓
                    </span>
                    <span className="num-tabular mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
                      {l.no}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-snug break-words">
                        {l.title}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block text-[11px] leading-snug",
                          has ? "text-muted-foreground" : "text-muted-foreground/70",
                        )}
                      >
                        {has
                          ? `${l.questions} question${l.questions === 1 ? "" : "s"}`
                          : "Questions not loaded yet"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="mt-5 text-sm text-destructive">{error}</p>}

          {/* How many questions */}
          <div className="mt-6 rounded-2xl border border-border bg-card/60 p-5">
            <h2 className="text-sm font-semibold">How many questions?</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {poolSize > 0
                ? `${poolSize} question${poolSize === 1 ? "" : "s"} available in the lessons you picked.`
                : "Pick a lesson with questions loaded to see how many are available."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[5, 10, 20, 30, 50].map((n) => {
                const disabled = poolSize > 0 && n > poolSize;
                return (
                  <button
                    key={n}
                    onClick={() => pickPreset(n)}
                    disabled={disabled}
                    aria-pressed={count === n}
                    className={cn(
                      "rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
                      count === n
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-card/60 text-muted-foreground hover:border-primary/40",
                      disabled && "cursor-not-allowed opacity-40",
                    )}
                  >
                    {n}
                  </button>
                );
              })}
              <button
                onClick={pickAll}
                disabled={poolSize === 0}
                aria-pressed={count === 0}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
                  count === 0
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-card/60 text-muted-foreground hover:border-primary/40",
                  poolSize === 0 && "cursor-not-allowed opacity-40",
                )}
              >
                All questions{poolSize > 0 ? ` (${poolSize})` : ""}
              </button>
            </div>
            {/* Type an exact number, not just a preset */}
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background/40 px-4 py-3">
              <label htmlFor="question-count" className="text-sm font-semibold">
                Or type a number
              </label>
              <input
                id="question-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={poolSize > 0 ? poolSize : undefined}
                step={1}
                value={countText}
                onChange={(e) => onCountInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") begin();
                }}
                placeholder="e.g. 12"
                aria-describedby="question-count-hint"
                className="num-tabular h-10 w-24 rounded-xl border border-input bg-background/60 px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <span id="question-count-hint" className="text-xs text-muted-foreground">
                {poolSize > 0
                  ? `Any number from 1 to ${poolSize}.`
                  : "Pick a lesson with questions loaded first."}
              </span>
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              {count < 0
                ? "Type a number above, or pick All questions."
                : count === 0
                  ? "You will answer every question in the lessons you picked."
                  : `You will answer ${effectiveCount} question${effectiveCount === 1 ? "" : "s"}.`}
              {count > 0 && poolSize > 0 && count > poolSize
                ? ` Only ${poolSize} are available, so the paper is capped at ${poolSize}.`
                : ""}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={begin}
              disabled={!ready || poolSize === 0 || count < 0}
              className="rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start the test
            </button>
            <span className="text-sm text-muted-foreground">
              {selected.length === 0
                ? `${subject?.name ?? "All lessons"} · all lessons`
                : lessonsLabel(selected)}{" "}
              · {count < 0 ? "choose how many questions" : count === 0 ? `all ${poolSize} questions` : `${effectiveCount} questions`} · 1 mark each
            </span>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Loading / error ────────────────────────────────────────────────────────
  if (paper.isLoading) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">
          Dealing your paper…
        </div>
      </Layout>
    );
  }

  if (paper.isError || !current) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <p className="font-display text-xl font-semibold">Could not start the test.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {paper.error?.message ?? "Please try again."}
          </p>
          <button
            onClick={() => setStarted(false)}
            className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Back to setup
          </button>
        </div>
      </Layout>
    );
  }

  // ── The test runner ────────────────────────────────────────────────────────
  const progress = ((step + 1) / questions.length) * 100;
  const currentLesson = findLesson(current.lesson);

  return (
    <Layout>
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {selected.length === 0 ? `${subject?.name ?? "All lessons"} · all lessons` : lessonsLabel(selected)}
            </p>
            <p className="num-tabular mt-1 font-display text-lg font-semibold">
              Question {step + 1} <span className="text-muted-foreground">/ {questions.length}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Time</p>
            <p className="num-tabular font-display text-lg font-semibold">{fmt(elapsed)}</p>
          </div>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div key={step} className="animate-rise mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <p className="text-xs font-medium uppercase tracking-wide text-primary">
            {currentLesson
              ? `${currentLesson.klass.label} ${currentLesson.subject.short} · Ch ${currentLesson.lesson.no} · 1 mark`
              : `1 mark`}
          </p>
          <h2 className="mt-3 text-xl font-semibold leading-snug sm:text-2xl">{current.q}</h2>

          <div className="mt-6 grid gap-2.5">
            {current.o.map((opt, i) => (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={picked[step] !== null}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all",
                  picked[step] === i
                    ? "border-primary bg-primary/20"
                    : "border-border bg-secondary/40 hover:border-primary/50 hover:bg-secondary",
                )}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-background/60 text-xs font-bold text-muted-foreground">
                  {LETTERS[i]}
                </span>
                <span className="text-sm font-medium sm:text-[15px]">{opt}</span>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {answeredCount} of {questions.length} answered · answers lock once chosen
          </p>
          <button
            onClick={() => void finish(picked)}
            disabled={submit.isPending || answeredCount === 0}
            className="rounded-lg border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary disabled:opacity-40"
          >
            {submit.isPending ? "Marking…" : "Finish & get my score"}
          </button>
        </div>
      </div>
    </Layout>
  );
}
