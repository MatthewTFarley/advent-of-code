import type { Day, Solution } from "./day.ts";
import { type Outcome, prepare } from "./languages.ts";
import { duration, faint, gold, green, red, say, soft } from "./paint.ts";
import type { Part } from "./puzzle.ts";

export interface Case {
  part: Part;
  input: string;
  inputPath: string;
  /** Shown beside the result when there's more than one input in play. */
  name: string;
  expected?: string;
}

export interface Result extends Case, Outcome {
  solution: Solution;
  /** Undefined when there was nothing to compare with. */
  passed?: boolean;
}

/** Runs every solution against every case, printing each result as it lands. */
export async function solve(
  day: Day,
  solutions: Solution[],
  cases: Case[],
  options: { timeout: number; live: boolean },
): Promise<Result[]> {
  const results: Result[] = [];
  for (const solution of solutions) {
    const run = await prepare(
      solution.language,
      solution.path,
      day.label.replace("/", "-"),
      options,
    );
    for (const each of cases) {
      const outcome = await run(each.part, each.input, each.inputPath);
      const result = {
        ...each,
        ...outcome,
        solution,
        passed: judge(each, outcome),
      };
      results.push(result);
      report(result);
    }
  }
  return results;
}

function judge(
  { expected }: Case,
  { ok, answer }: Outcome,
): boolean | undefined {
  if (!ok) return false;
  if (!answer || expected === undefined) return undefined;
  return answer === expected;
}

function report(result: Result): void {
  const { solution, part, name, answer, error, expected, passed } = result;
  const label = `${soft(solution.language.id.padEnd(11))} ${faint("part")} ${part}`;
  const time = faint(duration(result.milliseconds).padStart(8));
  const source = name ? `  ${faint(name)}` : "";

  if (error) {
    say(`${red("✗")} ${label}  ${time}  ${red(error)}${source}`);
    return;
  }
  if (!answer) {
    say(`${faint("·")} ${label}  ${time}  ${faint("unsolved")}${source}`);
    return;
  }

  const mark =
    passed === undefined ? gold("?") : passed ? green("✓") : red("✗");
  const [first, ...more] = answer.split("\n");
  const wanted = passed === false ? red(`  expected ${expected}`) : "";
  if (!more.length) {
    say(`${mark} ${label}  ${time}  ${first}${wanted}${source}`);
    return;
  }
  say(`${mark} ${label}  ${time}${wanted}${source}`);
  for (const line of [first, ...more]) say(`    ${line}`);
}

export function sampleCases(day: Day, parts: Part[]): Case[] {
  const { samples } = day;
  return parts.flatMap((part) => {
    // Part two often brings its own sample; then the first one steps aside.
    const known = samples.filter(
      ({ expected }) => expected[part] !== undefined,
    );
    return (known.length ? known : samples).map((sample) => ({
      part,
      input: sample.input,
      inputPath: sample.path,
      name: samples.length > 1 ? sample.name : "",
      expected: sample.expected[part],
    }));
  });
}

export function realCases(day: Day, parts: Part[]): Case[] {
  const { input, inputPath, progress } = day;
  if (input === undefined) return [];
  return parts.map((part) => ({
    part,
    input,
    inputPath,
    name: "",
    expected: progress.answers[part],
  }));
}
