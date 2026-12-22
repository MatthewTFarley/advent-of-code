import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { isInstalled, languages } from "../languages.ts";
import { SESSION, startSite } from "./site.ts";

/** A whole copy of the workshop, so that real days are never touched. */
const root = mkdtempSync(join(tmpdir(), "aoc-"));
const repo = join(import.meta.dirname, "../..");
let site: Awaited<ReturnType<typeof startSite>>;

before(async () => {
  for (const item of [
    "aoc",
    "cli",
    "languages",
    "package.json",
    "go.mod",
    "Cargo.toml",
    "Cargo.lock",
    "mise.toml",
  ]) {
    cpSync(join(repo, item), join(root, item), {
      recursive: true,
      filter: (path) => !path.endsWith("/target"),
    });
  }
  site = await startSite();
});

after(() => {
  site.stop();
  rmSync(root, { recursive: true, force: true });
});

function aoc(...args: string[]) {
  return new Promise<{ code: number; output: string }>((resolve) => {
    const env = {
      ...process.env,
      AOC_SITE: site.url,
      AOC_PAUSE: "0",
      AOC_SESSION: SESSION,
      NO_COLOR: "1",
      FORCE_COLOR: undefined,
      MISE_TRUSTED_CONFIG_PATHS: root,
    };
    execFile(
      join(root, "aoc"),
      args,
      { cwd: root, env },
      (error, stdout, stderr) =>
        resolve({
          code: error ? Number(error.code) : 0,
          output: stdout + stderr,
        }),
    );
  });
}

const file = (path: string) => join(root, path);

/** The same answer in every language, using a helper from its kit. */
const sums: Record<string, [string, string][]> = {
  elixir: [["    nil", "    input |> integers() |> Enum.sum()"]],
  go: [
    [
      "\treturn nil",
      "\tsum := 0\n\tfor _, n := range aoc.Integers(input) {\n\t\tsum += n\n\t}\n\treturn sum",
    ],
  ],
  python: [
    ["    return None", '    print("noise")\n    return sum(integers(input))'],
  ],
  ruby: [["  nil", '  puts "noise"\n  integers(input).sum']],
  rust: [
    [
      "    None",
      '    println!("noise");\n    Some(integers(input).iter().sum())',
    ],
  ],
  typescript: [
    [
      "  return undefined;",
      '  console.log("noise");\n  return integers(input).reduce((a, b) => a + b, 0);',
    ],
  ],
};

test("every kit has the same shape", () => {
  for (const { id, extension } of languages) {
    const template = readFileSync(
      file(`languages/${id}/template.${extension}.txt`),
      "utf8",
    );
    assert.match(template, /\{\{title\}\}[\s\S]*\{\{url\}\}/, id);
    assert.ok(id in sums, `${id} is missing from this test`);
  }
});

for (const { id, extension, ...rest } of languages) {
  const skip = !isInstalled({ id, extension, ...rest }) && "not installed";
  test(`${id}: from template to tested solution`, { skip }, async () => {
    const started = await aoc("new", "2022/1", "--lang", id);
    assert.equal(started.code, 0, started.output);

    const untouched = await aoc("test", "2022/1", "--lang", id);
    assert.equal(untouched.code, 0, untouched.output);
    assert.match(untouched.output, /part 1.*unsolved/);

    const path = file(`2022/01/solution.${extension}`);
    let code = readFileSync(path, "utf8");
    for (const [from, to] of sums[id]) code = code.replace(from, to);
    writeFileSync(path, code);

    const tested = await aoc("test", "2022/1", "1", "--lang", id);
    assert.equal(tested.code, 0, tested.output);
    assert.match(tested.output, /✓ \w+ +part 1 +\d+ ms +6\n/);

    const again = await aoc("new", "2022/1", "--lang", id);
    assert.match(again.output, /= 2022\/01/);
    assert.equal(readFileSync(path, "utf8"), code);
  });
}

test("rust days are listed for editors", () => {
  const index = readFileSync(file("languages/rust/solutions.rs"), "utf8");
  assert.match(
    index,
    /"\.\.\/\.\.\/2022\/01\/solution\.rs"\]\nmod day_2022_01;/,
  );
});

test("values that aren't answers are never sent", async () => {
  const sent = site.requests.length;
  for (const answer of ["", " ", "NaN", "undefined", "None", "-Infinity"]) {
    const args = ["submit", "2022/1", "1", `--answer=${answer}`, "--yes"];
    const { code, output } = await aoc(...args);
    assert.equal(code, 1, answer);
    assert.match(output, /isn't an answer/);
  }
  assert.equal(site.requests.length, sent);
});

test("an answer goes from wrong, to refused, to right", async () => {
  const wrong = await aoc("submit", "2022/1", "1", "-a", "99", "--yes");
  assert.equal(wrong.code, 1);
  assert.match(wrong.output, /Too high/);

  const sent = site.requests.length;
  const repeated = await aoc("submit", "2022/1", "1", "-a", "99", "--yes");
  assert.match(repeated.output, /already tried 99/);
  const higher = await aoc("submit", "2022/1", "1", "-a", "100", "--yes");
  assert.match(higher.output, /can't be right/);
  const hasty = await aoc("submit", "2022/1", "1", "-a", "60", "--yes");
  assert.match(hasty.output, /wait another/);
  assert.equal(site.requests.length, sent, "refusals never reach the site");

  const progress = file("2022/01/puzzle/progress.json");
  const saved = JSON.parse(readFileSync(progress, "utf8"));
  writeFileSync(progress, JSON.stringify({ ...saved, waitUntil: 0 }));

  const right = await aoc("submit", "2022/1", "1", "--lang", "ts", "--yes");
  assert.equal(right.code, 0, right.output);
  assert.match(right.output, /That's right!/);
  assert.match(
    readFileSync(file("2022/01/puzzle/puzzle.md"), "utf8"),
    /Part Two/,
  );
});

test("part two uses its own sample, and real answers are checked", async () => {
  const tested = await aoc("test", "2022/1", "2", "--lang", "ts");
  assert.match(tested.output, /unsolved +2\.txt/);
  const ran = await aoc("run", "2022", "1", "1", "--lang", "ts");
  assert.match(ran.output, /✓ typescript +part 1 +\d+ ms +60\n/);
});

test("unusual replies to an answer are understood", async () => {
  const progress = file("2022/05/puzzle/progress.json");
  await aoc("new", "2022/5", "--lang", "py");
  const submit = (style: typeof site.replies.style, answer = "60") => {
    site.replies.style = style;
    writeFileSync(progress, '{ "answers": {}, "guesses": [] }');
    return aoc("submit", "2022/5", "1", "-a", answer, "--yes");
  };
  assert.match((await submit("bare")).output, /That's right!/);
  assert.match((await submit("redirect")).output, /That's right!/);
  const broken = await submit("broken");
  assert.equal(broken.code, 1);
  assert.match(broken.output, /answered 400/);
  assert.doesNotMatch(broken.output, /aoc login/);
  const ignored = await submit("ignored", "61");
  assert.equal(ignored.code, 1);
  assert.match(ignored.output, /puzzle again instead of a verdict/);
  site.replies.style = "page";
});

test("next resumes at the first day without both stars", async () => {
  const { output } = await aoc("next", "2022", "--lang", "py");
  assert.match(output, /2022\/02/);
  const status = await aoc("status", "2022");
  assert.match(status.output, / 1 {2}★★ {2}Counting Beans/);
});

test("mistakes get a sentence, not a stack trace", async () => {
  for (const [args, message] of [
    [["dance"], /There's no "dance"/],
    [["new", "2025/13"], /days 1 to 12/],
    [["new", "1999/1"], /Events run from 2015/],
    [["test", "2022/1", "3"], /part is 1 or 2/],
    [["new", "2022/3", "--lang", "cobol"], /no kit for "cobol"/],
    [["test", "--nope"], /--nope/],
  ] as const) {
    const { code, output } = await aoc(...args);
    assert.equal(code, 1);
    assert.match(output, message);
    assert.doesNotMatch(output, /\n\s+at /);
  }
});
