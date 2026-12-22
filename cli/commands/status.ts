import { daysOf, lastDay, latestYear, years } from "../calendar.ts";
import { Day } from "../day.ts";
import { bold, faint, gold, headline, say, soft, star } from "../paint.ts";
import { parseStars } from "../puzzle.ts";
import type { Command } from "../request.ts";
import { fetchCalendar } from "../site.ts";
import { rememberStars } from "../state.ts";

export default {
  summary: "See your stars; --force asks the site",
  usage: "[year] [--force]",
  async run({ year, namesYear, options }) {
    const wanted = namesYear ? [year] : years();
    if (options.force) {
      for (const each of wanted) {
        rememberStars(each, parseStars(await fetchCalendar(each)));
      }
    }
    if (namesYear) showYear(year);
    else showSky();
  },
} satisfies Command;

/** Every year at once: a row of stars each, newest first. */
export function showSky(): void {
  headline("Advent of Code");
  const columns = Array.from({ length: 25 }, (_, index) => index + 1);
  say(
    faint(
      `      ${columns.map((day) => (day % 5 ? "  " : String(day).padStart(2))).join("")}`,
    ),
  );
  for (const year of years().toReversed()) {
    const days = daysOf(year).map((day) => new Day(year, day));
    const total = days.reduce((sum, { stars }) => sum + stars, 0);
    const row = days
      .map((day) => ` ${star(day.stars, day.solutions.length > 0)}`)
      .join("");
    const gap = "  ".repeat(25 - lastDay(year));
    say(
      `${(year === latestYear() ? bold : soft)(year)}  ${row}${gap}  ${total ? gold(total) : ""}`.trimEnd(),
    );
  }
  say();
}

/** One year: its days, their titles, and the languages they're solved in. */
function showYear(year: number): void {
  headline(String(year));
  for (const each of daysOf(year)) {
    const day = new Day(year, each);
    const { stars, solutions, title } = day;
    const marks = star(stars && 2) + star(stars > 1 ? 2 : 0);
    const names = solutions.map(({ language }) => language.id).join(" ");
    say(
      `${soft(String(each).padStart(2))}  ${marks}  ${title.padEnd(40)} ${faint(names)}`.trimEnd(),
    );
  }
  say();
}
