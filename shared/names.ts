// ── Placeholder-name guard ────────────────────────────────────────────────────
// A player's name is what identifies them in their own saved history, so a
// test/demo/seed name would leave a fake-looking entry behind. A name matching
// one of these is refused when a paper is submitted, so no example entry can
// ever be recorded.
//
// Shared by the server (db.ts / routers.ts) and the client (Quiz.tsx) so the
// player is told the same thing the server enforces.

const PLACEHOLDER_NAMES = [
  "test",
  "test player",
  "test player one",
  "test player two",
  "test user",
  "tester",
  "testing",
  "demo",
  "demo player",
  "demo user",
  "sample",
  "sample player",
  "example",
  "example player",
  "placeholder",
  "player",
  "player one",
  "player 1",
  "anonymous",
  "anon",
  "guest",
  "user",
  "admin",
  "foo",
  "bar",
  "asdf",
  "qwerty",
  "abc",
  "xyz",
];

/** True when a display name is a placeholder/test name rather than a real player. */
export function isPlaceholderName(name: string | null | undefined): boolean {
  const n = (name ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  if (n.length === 0) return true;
  if (PLACEHOLDER_NAMES.includes(n)) return true;
  // "test 1", "demo player 2", "sample-3", "dummy" …
  if (/^(test|demo|sample|example|placeholder|dummy|fake)([ _-]?\d+)?$/.test(n)) return true;
  return false;
}

/** The message shown when a placeholder name is refused. */
export const PLACEHOLDER_NAME_MESSAGE =
  "Please use your real name — names like “test” or “demo” are not allowed.";
