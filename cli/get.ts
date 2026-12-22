import type { Day } from "./day.ts";
import { faint, green, say } from "./paint.ts";
import { parsePuzzle } from "./puzzle.ts";
import { readSession } from "./session.ts";
import { fetchInput, fetchPuzzle } from "./site.ts";

/** Fetches whatever a day is missing. What's on disk is never fetched again. */
export async function get(day: Day, { refresh = false } = {}): Promise<void> {
  const isComplete = Object.keys(day.progress.answers).length === 2;
  if (!day.markdown || (refresh && !isComplete)) {
    day.learn(parsePuzzle(await fetchPuzzle(day.year, day.day)));
    say(`${green("↓")} puzzle ${faint(`${day.samples.length} sample(s)`)}`);
  }

  if (day.input !== undefined) return;
  if (!readSession()) {
    say(faint("○ input needs a login: aoc login"));
    return;
  }
  day.input = await fetchInput(day.year, day.day);
  say(`${green("↓")} input`);
}
