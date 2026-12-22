import assert from "node:assert/strict";
import { test } from "node:test";
import { isUnlocked, lastDay, latestYear } from "../calendar.ts";
import { parsePuzzle, parseStars, parseVerdict } from "../puzzle.ts";
import { calendarPage, puzzlePage, verdictPage } from "./site.ts";

test("part one alone gives a sample and its answer", () => {
  const { markdown, samples, answers } = parsePuzzle(puzzlePage(0));
  assert.deepEqual(samples, [{ input: "1 < 2\n3", expected: { 1: "6" } }]);
  assert.deepEqual(answers, {});
  assert.match(markdown, /^# Day 1: Counting Beans\n/);
  assert.match(markdown, /```\n1 < 2\n3\n```/);
  assert.match(markdown, /the sum is \*\*`6`\*\*/);
});

test("part two brings its own sample and the accepted answers", () => {
  const { markdown, samples, answers } = parsePuzzle(puzzlePage(2));
  assert.deepEqual(samples[1], { input: "4\n5", expected: { 2: "20" } });
  assert.deepEqual(answers, { 1: "60", 2: "6000" });
  assert.match(markdown, /\n## Part Two\n/);
});

test("the calendar gives stars per day", () => {
  assert.deepEqual(parseStars(calendarPage), { 1: 2, 2: 1, 3: 0 });
});

test("verdicts are understood, with how long to wait", () => {
  const read = (message: string) => parseVerdict(verdictPage(message));
  assert.deepEqual(read("That's the right answer!"), { kind: "right" });
  assert.deepEqual(
    read(
      "That's not the right answer; your answer is too high. Please wait one minute before trying again.",
    ),
    { kind: "wrong", hint: "high", wait: 60 },
  );
  assert.deepEqual(
    read(
      "That's not the right answer. Please wait 5 minutes before trying again.",
    ),
    { kind: "wrong", hint: undefined, wait: 300 },
  );
  assert.deepEqual(
    read("You gave an answer too recently. You have 4m 12s left to wait."),
    { kind: "early", wait: 252 },
  );
  assert.equal(
    read("You don't seem to be solving the right level.").kind,
    "done",
  );
  assert.equal(read("Something new").kind, "unknown");
});

test("the calendar knows when puzzles unlock", () => {
  assert.equal(lastDay(2024), 25);
  assert.equal(lastDay(2025), 12);
  assert.equal(isUnlocked(2026, 1, Date.UTC(2026, 11, 1, 4, 59)), false);
  assert.equal(isUnlocked(2026, 1, Date.UTC(2026, 11, 1, 5)), true);
  assert.equal(latestYear(Date.UTC(2026, 10, 30)), 2025);
  assert.equal(latestYear(Date.UTC(2026, 11, 2)), 2026);
});
