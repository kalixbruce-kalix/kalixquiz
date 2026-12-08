import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import Layout from "@/components/Layout";
import { usePlayer, SUPPORTED_CLASS } from "@/lib/player";
import { CLASSES } from "../../../shared/syllabus";
import { isPlaceholderName, PLACEHOLDER_NAME_MESSAGE } from "../../../shared/names";
import { cn } from "@/lib/utils";

// ── Login ───────────────────────────────────────────────────────────────────
// No account, no password: a player types their NAME, their SECTION and picks
// their CLASS, and that is what identifies them in their own saved history. The
// class and section are stored with the name so the test setup opens on the
// right class.
//
// The app covers Class 12 only, so Class 12 is the only class offered — the
// picker is still shown because the login page is specified to ask for it.
export default function Login() {
  const [, navigate] = useLocation();
  const { player, ready, setName } = usePlayer();

  const [name, setNameInput] = useState("");
  const [section, setSection] = useState("");
  const [classNo, setClassNo] = useState<number>(SUPPORTED_CLASS);
  const [error, setError] = useState<string | null>(null);

  // Prefill with the name this browser already saved.
  useEffect(() => {
    if (player) {
      setNameInput(player.name);
      setSection(player.section);
      setClassNo(player.classNo);
    }
  }, [player]);

  function submit() {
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
    setName(trimmed, classNo, section);
    navigate("/quiz");
  }

  return (
    <Layout>
      <div className="mx-auto w-full max-w-md px-4 py-14 sm:px-6 sm:py-20">
        <div className="rounded-2xl border border-border bg-card/60 p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Log in to play</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Just your name, your section and your class — no email, no password. Your scores are
            saved in this browser so you can track your progress.
          </p>

          <div className="mt-7">
            <label htmlFor="login-name" className="text-sm font-semibold">
              Name
            </label>
            <input
              id="login-name"
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              maxLength={24}
              placeholder="e.g. Kalix"
              autoComplete="nickname"
              className="mt-2 h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="mt-5">
            <label htmlFor="login-section" className="text-sm font-semibold">
              Section
            </label>
            <input
              id="login-section"
              value={section}
              onChange={(e) => setSection(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              maxLength={8}
              placeholder="e.g. D"
              autoComplete="off"
              className="mt-2 h-11 w-full rounded-xl border border-input bg-background/60 px-3.5 text-sm uppercase outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Your section in school — it is saved with your name and class.
            </p>
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-semibold">Class</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {CLASSES.map((c) => (
                <button
                  key={c.no}
                  onClick={() => setClassNo(c.no)}
                  aria-pressed={classNo === c.no}
                  className={cn(
                    "rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors",
                    classNo === c.no
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-card/60 text-muted-foreground hover:border-primary/40",
                  )}
                >
                  {c.label}
                  <span className="ml-2 text-[11px] font-normal uppercase tracking-wide opacity-70">
                    {c.stage}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="mt-5 text-sm text-destructive">{error}</p>}

          <button
            onClick={submit}
            disabled={!ready}
            className="mt-7 w-full rounded-xl bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      </div>
    </Layout>
  );
}
