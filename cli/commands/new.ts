import { begin } from "../begin.ts";
import type { Command } from "../request.ts";

export default {
  summary: "Start a day, or pick one back up",
  usage: "[year] <day> [--lang go,rust]",
  run: ({ day, languages }) => begin(day, languages),
} satisfies Command;
