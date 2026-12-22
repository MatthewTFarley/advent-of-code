import { Problem } from "../problem.ts";
import type { Command } from "../request.ts";

export default {
  summary: "Print a day's puzzle",
  usage: "[year] [day]",
  async run({ day }) {
    if (!day.markdown) {
      throw new Problem(
        `${day.label} isn't here yet. Run: aoc new ${day.label}`,
      );
    }
    console.log(day.markdown);
  },
} satisfies Command;
