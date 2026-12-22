import { spawn } from "node:child_process";
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import { delimiter, join } from "node:path";
import { CACHE, ROOT, readJson, readText, writeText } from "./files.ts";
import { Problem } from "./problem.ts";
import type { Part } from "./puzzle.ts";

const KITS = join(ROOT, "languages");
const BUILDS = join(CACHE, "build");

/** A language is a folder in languages/ described by its language.json. */
export interface Language {
  id: string;
  name: string;
  aliases: string[];
  extension: string;
  build?: string[];
  run: string[];
  /** A file in the kit that lists every solution, for editors that need one. */
  index?: { file: string; entry: string };
}

export interface Outcome {
  ok: boolean;
  answer: string;
  /** What went wrong, when it did. */
  error: string;
  milliseconds: number;
}

export const languages: Language[] = readdirSync(KITS)
  .toSorted()
  .map((id) => ({
    id,
    ...readJson(join(KITS, id, "language.json"), {} as Omit<Language, "id">),
  }))
  .filter((language) => language.run);

export function findLanguage(name: string): Language {
  const wanted = name.toLowerCase();
  const language = languages.find(
    ({ id, aliases }) => id === wanted || aliases.includes(wanted),
  );
  if (language) return language;
  const known = languages.map(({ id }) => id).join(", ");
  throw new Problem(`There's no kit for "${name}". Known: ${known}.`);
}

export function template(
  { id, extension }: Language,
  values: Record<string, string>,
): string {
  const path = join(KITS, id, `template.${extension}.txt`);
  return (readText(path) ?? "").replace(
    /\{\{(\w+)\}\}/g,
    (_, key: string) => values[key] ?? "",
  );
}

/** Rewrites the list of solutions, in kits that keep one. */
export function writeIndex({ id, extension, index }: Language): void {
  if (!index) return;
  const entries = readdirSync(ROOT)
    .filter((year) => /^20\d\d$/.test(year))
    .flatMap((year) =>
      readdirSync(join(ROOT, year)).map((day) => ({ year, day })),
    )
    .map((place) => ({ ...place, solution: `solution.${extension}` }))
    .filter(({ year, day, solution }) =>
      existsSync(join(ROOT, year, day, solution)),
    )
    .map((values) =>
      index.entry.replace(
        /\{(year|day|solution)\}/g,
        (_, key: keyof typeof values) => values[key],
      ),
    );
  writeText(
    join(KITS, id, index.file),
    ["// Written by aoc new, for editors.", ...entries, ""].join("\n"),
  );
}

export const isInstalled = ({ build, run }: Language) => {
  const [command] = build ?? run;
  return (process.env.PATH ?? "").split(delimiter).some((folder) => {
    try {
      accessSync(join(folder, command), constants.X_OK);
      return true;
    } catch {
      return false;
    }
  });
};

/** Builds a solution if its language needs it, then offers to run it. */
export async function prepare(
  language: Language,
  solution: string,
  name: string,
  options: { timeout: number; live: boolean },
) {
  const env = { ...process.env, AOC_SOLUTION: solution };
  const fill = (command: string[], part = "") =>
    command.map((word) =>
      word
        .replace("{kit}", join(KITS, language.id))
        .replace("{solution}", solution)
        .replace("{binary}", join(BUILDS, `${name}-${language.id}`))
        .replace("{part}", part),
    );

  let failure: Outcome | undefined;
  if (language.build) {
    mkdirSync(BUILDS, { recursive: true });
    // Compiling gets its own generous limit: it isn't the solution's fault.
    const built = await execute(fill(language.build), "", env, {
      ...options,
      timeout: 300,
    });
    if (!built.ok) failure = { ...built, error: `build ${built.error}` };
  }

  return async (part: Part, input: string, inputPath: string) =>
    failure ??
    execute(
      fill(language.run, String(part)),
      input,
      { ...env, AOC_INPUT: inputPath },
      options,
    );
}

function execute(
  [command, ...args]: string[],
  input: string,
  env: NodeJS.ProcessEnv,
  { timeout, live }: { timeout: number; live: boolean },
): Promise<Outcome> {
  return new Promise((resolve) => {
    const start = performance.now();
    const child = spawn(command, args, {
      cwd: ROOT,
      env,
      timeout: timeout * 1000,
      killSignal: "SIGKILL",
      stdio: ["pipe", "pipe", live ? "inherit" : "pipe"],
    });
    let answer = "";
    let noise = "";
    child.stdout?.setEncoding("utf8").on("data", (text) => (answer += text));
    child.stderr?.setEncoding("utf8").on("data", (text) => (noise += text));

    const finish = (error: string) =>
      resolve({
        ok: !error,
        answer: answer.replace(/\n+$/, ""),
        error,
        milliseconds: performance.now() - start,
      });
    child.on("error", (error: NodeJS.ErrnoException) =>
      finish(
        error.code === "ENOENT" ? `needs ${command} installed` : error.message,
      ),
    );
    child.on("close", (code, signal) => {
      if (signal === "SIGKILL") finish(`stopped after ${timeout} s`);
      else if (code === 0) finish("");
      else finish(gist(noise));
    });
    // A solution may finish without reading all of its input.
    child.stdin?.on("error", () => {});
    child.stdin?.end(input);
  });
}

/** The most telling line of an error: rarely the first in a stack trace. */
function gist(noise: string): string {
  const lines = noise.trim().split("\n");
  const telling = lines.find((line) => /error|exception|panic/i.test(line));
  return (telling ?? lines[0]).trim() || "failed";
}
