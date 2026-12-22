import { relative, sep } from "node:path";
import {
  daysOf,
  FIRST_YEAR,
  isUnlocked,
  lastDay,
  latestYear,
} from "./calendar.ts";
import { Day, type Solution } from "./day.ts";
import { ROOT } from "./files.ts";
import { findLanguage, type Language } from "./languages.ts";
import { Problem } from "./problem.ts";
import type { Part } from "./puzzle.ts";
import { readState } from "./state.ts";

export interface Options {
  lang?: string[];
  file?: string;
  answer?: string;
  timeout?: string;
  force?: boolean;
  watch?: boolean;
  yes?: boolean;
  help?: boolean;
}

export interface Command {
  /** One line for the overview. */
  summary: string;
  /** What may follow the command's name. */
  usage: string;
  run(request: Request): Promise<void>;
}

/**
 * What was asked for: [year] [day] [part], where 2022/8 and 2022 8 are the same.
 * Whatever is left out comes from the folder you're in, then from last time.
 */
export class Request {
  readonly options: Options;
  readonly #year?: number;
  readonly #day?: number;
  readonly #part?: Part;

  constructor(words: string[], options: Options) {
    this.options = options;
    const numbers = words.flatMap((word) => word.split("/")).filter(Boolean);
    if (numbers.some((word) => !/^\d+$/.test(word))) {
      throw new Problem(
        `Expected [year] [day] [part], got "${words.join(" ")}".`,
      );
    }

    const rest = numbers.map(Number);
    if (rest[0] >= 1000) this.#year = checkYear(rest.shift()!);
    const [day, part, ...extra] = rest;
    if (extra.length) throw new Problem("That's one number too many.");
    if (part !== undefined && part !== 1 && part !== 2) {
      throw new Problem(`The part is 1 or 2, not ${part}.`);
    }
    this.#day = day;
    this.#part = part;
  }

  get year(): number {
    return this.#year ?? here().year ?? readState().year ?? latestYear();
  }

  /** True when a year was named without a day. */
  get wantsWholeYear(): boolean {
    return this.#year !== undefined && this.#day === undefined;
  }

  get namesYear(): boolean {
    return this.#year !== undefined;
  }

  get day(): Day {
    const { year } = this;
    const nearby = [here(), readState()].find((place) => place.year === year);
    const day = this.#day ?? nearby?.day;
    if (day === undefined) {
      throw new Problem("Which day? Name one, or run: aoc next");
    }
    if (day < 1 || day > lastDay(year)) {
      throw new Problem(`${year} has days 1 to ${lastDay(year)}, not ${day}.`);
    }
    if (!isUnlocked(year, day)) {
      throw new Problem(`${year} day ${day} hasn't unlocked yet.`);
    }
    return new Day(year, day);
  }

  /** The day asked for, or every started day of the year asked for. */
  get days(): Day[] {
    if (!this.wantsWholeYear) return [this.day];
    const days = daysOf(this.year)
      .map((day) => new Day(this.year, day))
      .filter(({ solutions }) => solutions.length);
    if (!days.length) throw new Problem(`${this.year} has no solutions yet.`);
    return days;
  }

  get part(): Part | undefined {
    return this.#part;
  }

  get parts(): Part[] {
    return this.#part ? [this.#part] : [1, 2];
  }

  get languages(): Language[] {
    return (this.options.lang ?? [])
      .flatMap((names) => names.split(","))
      .map(findLanguage);
  }

  /** The day's solutions, narrowed by --lang or --file. */
  solutions(day: Day): Solution[] {
    const { file } = this.options;
    if (file) {
      const solution = day.alternative(file);
      if (!solution) throw new Problem(`${day.label} has no ${file} to run.`);
      return [solution];
    }
    const wanted = this.languages.map(({ id }) => id);
    return day.solutions.filter(
      ({ language }) => !wanted.length || wanted.includes(language.id),
    );
  }

  get timeout(): number {
    const timeout = Number(this.options.timeout ?? 60);
    if (!(timeout > 0))
      throw new Problem("--timeout takes a number of seconds.");
    return timeout;
  }
}

function checkYear(year: number): number {
  if (year < FIRST_YEAR || year > latestYear()) {
    throw new Problem(`Events run from ${FIRST_YEAR} to ${latestYear()}.`);
  }
  return year;
}

/** The year and day of the folder you're standing in. */
function here(): { year?: number; day?: number } {
  const [year, day] = relative(ROOT, process.cwd()).split(sep);
  if (!/^20\d\d$/.test(year)) return {};
  return {
    year: Number(year),
    day: day ? Number(day) || undefined : undefined,
  };
}
