import { describe, expect, it } from "vitest";
import { isPlaceholderName } from "./names";

// Placeholder names (test/demo/seed) are refused when a paper is submitted, so
// no invented player ever ends up in a saved attempt. These tests pin the guard.
describe("isPlaceholderName", () => {
  it("rejects the test/demo names used while building the app", () => {
    for (const name of [
      "Test Player One",
      "test player",
      "Test Player",
      "Demo",
      "demo user",
      "Sample",
      "Example Player",
      "Placeholder",
      "test 1",
      "demo-2",
      "sample_3",
      "dummy",
      "fake",
    ]) {
      expect(isPlaceholderName(name), name).toBe(true);
    }
  });

  it("rejects generic placeholders and empty names", () => {
    for (const name of ["", "   ", "guest", "anonymous", "user", "admin", "player", "foo", "asdf"]) {
      expect(isPlaceholderName(name), name).toBe(true);
    }
  });

  it("is case- and whitespace-insensitive", () => {
    expect(isPlaceholderName("  TEST   PLAYER  ")).toBe(true);
    expect(isPlaceholderName("DeMo")).toBe(true);
  });

  it("accepts real student names", () => {
    for (const name of [
      "Aarthi",
      "Priya S",
      "C S",
      "Rahul Kumar",
      "Mohammed Irfan",
      "Testimony Raj", // contains "test" but is a real name
      "Demolition Kumar",
      "Ananya",
    ]) {
      expect(isPlaceholderName(name), name).toBe(false);
    }
  });
});
