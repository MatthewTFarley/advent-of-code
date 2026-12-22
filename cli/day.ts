import { existsSync, readdirSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { ROOT, readJson, readText, writeJson, writeText } from "./files.ts";
import { type Language, languages } from "./languages.ts";
import type { ByPart, Part, Puzzle } from "./puzzle.ts";
import { puzzleUrl } from "./site.ts";
import { readStars } from "./state.ts";

export interface Guess {
  part: Part;
  answer: string;
  verdict: "right" | "wrong" | "high" | "low";
}

export interface Progress {
  answers: ByPart<string>;
  guesses: Guess[];
  /** No more guesses until then. */
  waitUntil?: number;
}

export interface Solution {
  language: Language;
  path: string;
}

export interface StoredSample {
  name: string;
  path: string;
  input: string;
  expected: ByPart<string>;
}

/**
 * One day of one year. Code sits in its folder; everything that belongs to
 * Advent of Code sits in puzzle/ inside it, which git ignores.
 */
export class Day {
  readonly year: number;
  readonly day: number;
  readonly folder: string;
  readonly inputPath: string;
  readonly #puzzle: string;

  constructor(year: number, day: number) {
    this.year = year;
    this.day = day;
    this.folder = join(ROOT, String(year), String(day).padStart(2, "0"));
    this.#puzzle = join(this.folder, "puzzle");
    this.inputPath = join(this.#puzzle, "input.txt");
  }

  get label(): string {
    return `${this.year}/${String(this.day).padStart(2, "0")}`;
  }

  get url(): string {
    return puzzleUrl(this.year, this.day);
  }

  get markdown(): string | undefined {
    return readText(join(this.#puzzle, "puzzle.md"));
  }

  get title(): string {
    return /^# Day \d+: (.+)$/m.exec(this.markdown ?? "")?.[1].trim() ?? "";
  }

  get input(): string | undefined {
    return readText(this.inputPath);
  }

  set input(text: string) {
    writeText(this.inputPath, text);
  }

  get progress(): Progress {
    return readJson(join(this.#puzzle, "progress.json"), {
      answers: {},
      guesses: [],
    });
  }

  set progress(progress: Progress) {
    writeJson(join(this.#puzzle, "progress.json"), progress);
  }

  /** Both what the site last said and what has been accepted since. */
  get stars(): number {
    return Math.max(
      readStars()[this.year]?.[this.day] ?? 0,
      Object.keys(this.progress.answers).length,
    );
  }

  get solutions(): Solution[] {
    return languages
      .map((language) => ({
        language,
        path: this.solutionPath(language),
      }))
      .filter(({ path }) => existsSync(path));
  }

  solutionPath({ extension }: Language): string {
    return join(this.folder, `solution.${extension}`);
  }

  /** Another file in the day's folder, run with the kit its extension names. */
  alternative(file: string): Solution | undefined {
    const path = join(this.folder, basename(file));
    const language = languages.find(
      ({ extension }) => `.${extension}` === extname(path),
    );
    return language && existsSync(path) ? { language, path } : undefined;
  }

  get samples(): StoredSample[] {
    const folder = join(this.#puzzle, "samples");
    if (!existsSync(folder)) return [];
    const expected = this.#expected;
    return readdirSync(folder)
      .filter((name) => name.endsWith(".txt"))
      .toSorted((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((name) => ({
        name,
        path: join(folder, name),
        input: readText(join(folder, name)) ?? "",
        expected: expected[name] ?? {},
      }));
  }

  get expectedPath(): string {
    return join(this.#puzzle, "samples", "expected.json");
  }

  get #expected(): Record<string, ByPart<string>> {
    return readJson(this.expectedPath, {});
  }

  /** Saves what a page taught us, without undoing corrections made by hand. */
  learn({ markdown, samples, answers }: Puzzle): void {
    writeText(join(this.#puzzle, "puzzle.md"), markdown);

    const { progress } = this;
    this.progress = {
      ...progress,
      answers: { ...progress.answers, ...answers },
    };

    const expected = this.#expected;
    for (const sample of samples) {
      const stored = this.samples;
      const known = stored.find(
        ({ input }) => input.trimEnd() === sample.input.trimEnd(),
      );
      const name = known?.name ?? `${stored.length + 1}.txt`;
      // A corrected sample no longer matches the page: leave it be.
      if (!known && expected[name]) continue;
      if (!known && stored.length >= samples.length) continue;
      if (!known) {
        writeText(join(this.#puzzle, "samples", name), `${sample.input}\n`);
      }
      expected[name] = { ...sample.expected, ...expected[name] };
    }
    if (samples.length) writeJson(this.expectedPath, expected);
  }
}
