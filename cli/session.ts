import { homedir } from "node:os";
import { join } from "node:path";
import { readText, writeText } from "./files.ts";
import { Problem } from "./problem.ts";

/** The login cookie lives outside the repo, readable only by you. */
export const SESSION = join(
  process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"),
  "aoc",
  "session",
);

export function readSession(): string | undefined {
  return process.env.AOC_SESSION ?? (readText(SESSION)?.trim() || undefined);
}

export function requireSession(): string {
  const session = readSession();
  if (!session) throw new Problem("You're not logged in. Run: aoc login");
  return session;
}

export const writeSession = (session: string) =>
  writeText(SESSION, `${session}\n`, 0o600);
