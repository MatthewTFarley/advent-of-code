import { begin } from "../begin.ts";
import { daysOf, isUnlocked } from "../calendar.ts";
import { Day } from "../day.ts";
import { gold, say } from "../paint.ts";
import { parseStars } from "../puzzle.ts";
import type { Command } from "../request.ts";
import { readSession } from "../session.ts";
import { fetchCalendar } from "../site.ts";
import { rememberStars } from "../state.ts";

export default {
  summary: "Go to the first day of a year without both stars",
  usage: "[year] [--lang go,rust]",
  async run({ year, languages }) {
    if (readSession())
      rememberStars(year, parseStars(await fetchCalendar(year)));

    const next = daysOf(year)
      .filter((day) => isUnlocked(year, day))
      .map((day) => new Day(year, day))
      .find(({ stars }) => stars < 2);
    if (next) return begin(next, languages);
    say(`${gold("★")} Nothing left to solve in ${year}. Try another year.`);
  },
} satisfies Command;
