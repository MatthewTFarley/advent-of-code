import { Day } from "../day.ts";
import { headline } from "../paint.ts";
import { get } from "../get.ts";
import type { Command } from "../request.ts";

export default {
  summary: "Fetch puzzles, inputs, samples and accepted answers",
  usage: "[year] [day]",
  async run({ days }) {
    for (const { year, day } of days) {
      const target = new Day(year, day);
      headline(target.label, target.title);
      await get(target, { refresh: true });
    }
  },
} satisfies Command;
