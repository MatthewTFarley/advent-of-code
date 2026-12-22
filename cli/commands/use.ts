import { bold, faint, say } from "../paint.ts";
import { Problem } from "../problem.ts";
import type { Command } from "../request.ts";
import { readState, remember } from "../state.ts";

export default {
  summary: "Choose the year and language to assume from now on",
  usage: "[year] [--lang go]",
  async run({ year, namesYear, languages: [language] }) {
    if (!namesYear && !language) {
      throw new Problem("Name a year, a --lang, or both.");
    }
    if (namesYear && year !== readState().year)
      remember({ year, day: undefined });
    if (language) remember({ language: language.id });

    const state = readState();
    say(
      `${bold(year)} ${faint("in")} ${bold(state.language ?? "any language")}`,
    );
  },
} satisfies Command;
