import { headline, say, faint } from "../paint.ts";
import type { Command } from "../request.ts";
import { realCases, solve } from "../solve.ts";

export default {
  summary: "Run solutions on your own input, timed",
  usage: "[year] [day] [part] [--lang go] [--file other.ts]",
  async run(request) {
    for (const day of request.days) {
      headline(day.label, day.title);
      const cases = realCases(day, request.parts);
      if (!cases.length) {
        say(faint(`no input yet: aoc get ${day.label}`));
        continue;
      }
      const results = await solve(day, request.solutions(day), cases, {
        timeout: request.timeout,
        live: !request.wantsWholeYear,
      });
      if (results.some(({ passed }) => passed === false)) process.exitCode = 1;
    }
  },
} satisfies Command;
