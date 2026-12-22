import { watch } from "node:fs";
import { relative } from "node:path";
import type { Day } from "../day.ts";
import { faint, headline, say } from "../paint.ts";
import { Problem } from "../problem.ts";
import type { Command, Request } from "../request.ts";
import { type Result, sampleCases, solve } from "../solve.ts";

export default {
  summary: "Check solutions against the samples",
  usage: "[year] [day] [part] [--lang go] [--watch]",
  async run(request) {
    if (request.options.watch) return keepTesting(request);
    const results = [];
    for (const day of request.days) results.push(...(await test(day, request)));
    if (results.some(({ passed }) => passed === false)) process.exitCode = 1;
  },
} satisfies Command;

async function test(day: Day, request: Request): Promise<Result[]> {
  headline(day.label, day.title);
  const cases = sampleCases(day, request.parts);
  if (!cases.length) {
    say(faint(`no samples yet: aoc get ${day.label}`));
    return [];
  }
  const results = await solve(day, request.solutions(day), cases, {
    timeout: request.timeout,
    live: !request.wantsWholeYear,
  });
  if (results.some(({ ok, passed }) => ok && passed === false)) {
    const path = relative(process.cwd(), day.expectedPath);
    say();
    say(
      faint(`expected answers are guessed from the page; fix them in ${path}`),
    );
  }
  return results;
}

async function keepTesting(request: Request): Promise<void> {
  if (request.wantsWholeYear) throw new Problem("--watch takes a single day.");
  const { day } = request;
  let isRunning = false;
  let isStale = true;

  const refresh = async () => {
    isStale = true;
    if (isRunning) return;
    isRunning = true;
    while (isStale) {
      isStale = false;
      console.clear();
      await test(day, request);
      say();
      say(faint("watching… ctrl-c to stop"));
    }
    isRunning = false;
  };

  let settle: NodeJS.Timeout | undefined;
  watch(day.folder, { recursive: true }, () => {
    clearTimeout(settle);
    settle = setTimeout(refresh, 80);
  });
  await refresh();
}
