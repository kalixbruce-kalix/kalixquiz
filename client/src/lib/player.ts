// ── Player identity (no accounts) ───────────────────────────────────────────
// A player is a name plus the class they picked on the login page. We keep both,
// plus an anonymous per-browser key, in localStorage so the same browser can read
// back its own history.
//
// The key is NOT a login: it carries no credential, is never checked against
// anything, and grants nothing beyond the rows it created. Clearing site data
// simply starts a fresh player.
import { useCallback, useEffect, useState } from "react";

const NAME_KEY = "kqm.playerName";
const CLASS_KEY = "kqm.playerClass";
const SECTION_KEY = "kqm.playerSection";
const ID_KEY = "kqm.playerKey";

/** The only class the app covers. Kept as a constant so the login page and the
 *  quiz setup agree on it. */
export const SUPPORTED_CLASS = 12;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // private mode / storage blocked — the app still works, just not remembered
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export type Player = { name: string; classNo: number; section: string; key: string };

/** Read the stored player, creating the anonymous key on first visit. */
export function loadPlayer(): Player | null {
  const name = read(NAME_KEY);
  if (!name) return null;
  let key = read(ID_KEY);
  if (!key) {
    key = newKey();
    write(ID_KEY, key);
  }
  const storedClass = Number(read(CLASS_KEY) ?? 0);
  return {
    name,
    classNo: storedClass === SUPPORTED_CLASS ? storedClass : SUPPORTED_CLASS,
    section: read(SECTION_KEY) ?? "",
    key,
  };
}

export function savePlayer(
  name: string,
  classNo: number = SUPPORTED_CLASS,
  section: string = "",
): Player {
  const trimmed = name.trim().slice(0, 24);
  const sec = section.trim().toUpperCase().slice(0, 8);
  let key = read(ID_KEY);
  if (!key) {
    key = newKey();
    write(ID_KEY, key);
  }
  write(NAME_KEY, trimmed);
  write(CLASS_KEY, String(classNo));
  write(SECTION_KEY, sec);
  return { name: trimmed, classNo, section: sec, key };
}

export function clearPlayer() {
  try {
    window.localStorage.removeItem(NAME_KEY);
    window.localStorage.removeItem(CLASS_KEY);
    window.localStorage.removeItem(SECTION_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * The player for this browser. `ready` is false on the very first render (before
 * localStorage has been read), so pages can avoid flashing a "who are you?" form
 * at someone who already has a name.
 */
export function usePlayer() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPlayer(loadPlayer());
    setReady(true);
  }, []);

  const setName = useCallback(
    (name: string, classNo: number = SUPPORTED_CLASS, section: string = "") => {
      const next = savePlayer(name, classNo, section);
      setPlayer(next);
      return next;
    },
    [],
  );

  const forget = useCallback(() => {
    clearPlayer();
    setPlayer(null);
  }, []);

  return { player, ready, setName, forget };
}
