import { existsSync } from "node:fs";
import { relative } from "node:path";
import type { Day } from "./day.ts";
import { writeText } from "./files.ts";
import {
  findLanguage,
  type Language,
  languages,
  template,
  writeIndex,
} from "./languages.ts";
import { faint, green, headline, say } from "./paint.ts";
import { Problem } from "./problem.ts";
import { get } from "./get.ts";
import { readState, remember } from "./state.ts";

/** Starts a day, or picks it back up: existing solutions are left alone. */
export async function begin(day: Day, asked: Language[]): Promise<void> {
  const chosen = asked.length ? asked : usual(day);
  headline(day.label, day.title);
  await get(day);

  for (const language of chosen) {
    const path = day.solutionPath(language);
    const isNew = !existsSync(path);
    if (isNew) {
      const title = [`${day.year} Day ${day.day}`, day.title]
        .filter(Boolean)
        .join(": ");
      writeText(path, template(language, { title, url: day.url }));
    }
    say(`${isNew ? green("+") : faint("=")} ${relative(process.cwd(), path)}`);
  }
  chosen.forEach(writeIndex);
  remember({ year: day.year, day: day.day, language: chosen[0].id });
  say();
  say(faint("then: aoc test --watch"));
}

function usual(day: Day): Language[] {
  const { language } = readState();
  if (day.solutions.length) return day.solutions.map((each) => each.language);
  if (language) return [findLanguage(language)];
  const known = languages.map(({ id }) => id).join(", ");
  throw new Problem(`Which language? Add --lang with one of: ${known}.`);
}
