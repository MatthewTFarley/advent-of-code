import { confirm } from "../ask.ts";
import type { Day, Guess } from "../day.ts";
import { bold, duration, faint, gold, headline, red, say } from "../paint.ts";
import { Problem } from "../problem.ts";
import { get } from "../get.ts";
import { parseVerdict, type Part } from "../puzzle.ts";
import type { Command, Request } from "../request.ts";
import { requireSession } from "../session.ts";
import { sendAnswer } from "../site.ts";
import { realCases, sampleCases, solve } from "../solve.ts";

export default {
  summary: "Send an answer, once you've confirmed it",
  usage: "[year] [day] [part] [--lang go] [--answer 42] [--yes]",
  async run(request) {
    requireSession();
    const { day } = request;
    const part = request.part ?? (day.progress.answers[1] ? 2 : 1);
    headline(`${day.label} part ${part}`, day.title);

    const accepted = day.progress.answers[part];
    if (accepted) throw new Problem(`Already solved: ${accepted}`);

    const answer =
      request.options.answer ?? (await compute(day, part, request));
    checkGuess(day, part, answer);
    if (!request.options.yes && !(await confirm(`Send ${bold(answer)}?`)))
      return;
    await send(day, part, answer);
  },
} satisfies Command;

/** Runs the solutions, which must agree with their samples' and each other. */
async function compute(
  day: Day,
  part: Part,
  request: Request,
): Promise<string> {
  const solutions = request.solutions(day);
  const options = { timeout: request.timeout, live: true };
  const samples = await solve(
    day,
    solutions,
    sampleCases(day, [part]),
    options,
  );
  const results = await solve(day, solutions, realCases(day, [part]), options);
  say();

  const answers = new Set(
    results
      .filter(({ ok, answer }) => ok && answer)
      .map(({ answer }) => answer),
  );
  if (!answers.size) throw new Problem("There's no answer to send yet.");
  if (answers.size > 1) {
    throw new Problem("Your solutions disagree. Pick one with --lang.");
  }
  if (samples.some(({ passed }) => passed === false)) {
    say(red("Careful: a sample doesn't pass."));
  }
  return [...answers][0];
}

/** What a calculation gone wrong looks like, in one language or another. */
const NOT_AN_ANSWER = /^(|nan|undefined|null|none|nil|[+-]?inf(inity)?)$/i;

/** Refuses guesses that are no answer, known to be wrong, or too soon. */
function checkGuess(day: Day, part: Part, answer: string): void {
  if (NOT_AN_ANSWER.test(answer.trim())) {
    throw new Problem(`"${answer}" isn't an answer, so it wasn't sent.`);
  }
  const { guesses, waitUntil = 0 } = day.progress;
  for (const guess of guesses.filter((past) => past.part === part)) {
    if (guess.answer === answer) {
      throw new Problem(
        `You already tried ${answer}. It was ${describe(guess)}.`,
      );
    }
    if (isBeyond(answer, guess)) {
      throw new Problem(
        `${answer} can't be right: ${guess.answer} was ${describe(guess)}.`,
      );
    }
  }
  const wait = waitUntil - Date.now();
  if (wait > 0) {
    throw new Problem(`The site wants you to wait another ${duration(wait)}.`);
  }
}

const describe = ({ verdict }: Guess) =>
  verdict === "wrong" ? "wrong" : `too ${verdict}`;

function isBeyond(answer: string, { answer: past, verdict }: Guess): boolean {
  if (![answer, past].every((text) => /^-?\d+$/.test(text))) return false;
  return (
    (verdict === "high" && BigInt(answer) > BigInt(past)) ||
    (verdict === "low" && BigInt(answer) < BigInt(past))
  );
}

async function send(day: Day, part: Part, answer: string): Promise<void> {
  const verdict = parseVerdict(
    await sendAnswer(day.year, day.day, part, answer),
  );
  const { progress } = day;
  const waitUntil =
    "wait" in verdict ? Date.now() + verdict.wait * 1000 : undefined;
  const record = (result: Guess["verdict"]) => [
    ...progress.guesses,
    { part, answer, verdict: result },
  ];

  switch (verdict.kind) {
    case "right":
      day.progress = {
        answers: { ...progress.answers, [part]: answer },
        guesses: record("right"),
      };
      say(`${gold("★".repeat(day.stars))} ${bold("That's right!")}`);
      if (part === 1) await get(day, { refresh: true });
      return;
    case "wrong": {
      const result = verdict.hint ?? "wrong";
      day.progress = { ...progress, guesses: record(result), waitUntil };
      const reason = verdict.hint ? `Too ${verdict.hint}.` : "Not right.";
      throw new Problem(
        `${reason} Try again in ${duration(verdict.wait * 1000)}.`,
      );
    }
    case "early":
      day.progress = { ...progress, waitUntil };
      throw new Problem(
        `Not counted: the site wants another ${duration(verdict.wait * 1000)}.`,
      );
    case "done":
      say(
        faint(
          "The site already has this one, or isn't ready for it. Refreshing.",
        ),
      );
      return get(day, { refresh: true });
    case "ignored":
      await get(day, { refresh: true });
      if (day.progress.answers[part] === answer) {
        say(`${gold("★".repeat(day.stars))} ${bold("That's right!")}`);
        return;
      }
      throw new Problem(
        "The site showed the puzzle again instead of a verdict, so the " +
          "answer probably didn't count. Check the puzzle's page.",
      );
    case "unknown":
      throw new Problem(`The site said: ${verdict.message.slice(0, 200)}`);
  }
}
