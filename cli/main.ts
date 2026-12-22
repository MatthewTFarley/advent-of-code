import { parseArgs } from "node:util";
import langs from "./commands/langs.ts";
import login from "./commands/login.ts";
import create from "./commands/new.ts";
import next from "./commands/next.ts";
import open from "./commands/open.ts";
import get from "./commands/get.ts";
import read from "./commands/read.ts";
import run from "./commands/run.ts";
import status, { showSky } from "./commands/status.ts";
import submit from "./commands/submit.ts";
import test from "./commands/test.ts";
import use from "./commands/use.ts";
import { bold, faint, red, say, soft } from "./paint.ts";
import { Problem } from "./problem.ts";
import { type Command, Request } from "./request.ts";

/** In the order you'd meet them. */
const commands: Record<string, Command> = {
  login,
  new: create,
  next,
  get,
  read,
  test,
  run,
  submit,
  status,
  open,
  use,
  langs,
};

try {
  await main(process.argv.slice(2));
} catch (error) {
  const isExpected =
    error instanceof Problem ||
    (error as NodeJS.ErrnoException).code?.startsWith("ERR_PARSE_ARGS");
  if (!isExpected) throw error;
  console.error(`  ${red("✗")} ${(error as Error).message}`);
  process.exitCode = 1;
}

async function main(args: string[]): Promise<void> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      lang: { type: "string", short: "l", multiple: true },
      file: { type: "string" },
      answer: { type: "string", short: "a" },
      timeout: { type: "string" },
      force: { type: "boolean", short: "f" },
      watch: { type: "boolean", short: "w" },
      yes: { type: "boolean", short: "y" },
      help: { type: "boolean", short: "h" },
    },
  });

  const [name, ...words] = positionals;
  if (!name || name === "help") {
    showSky();
    return showCommands();
  }
  const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (!command)
    throw new Problem(`There's no "${name}". Run aoc to see what is.`);
  if (values.help) {
    say(command.summary);
    return say(`${bold(`aoc ${name}`)} ${soft(command.usage)}`);
  }
  await command.run(new Request(words, values));
}

function showCommands(): void {
  for (const [name, { summary }] of Object.entries(commands)) {
    say(`${bold(name.padEnd(8))} ${soft(summary)}`);
  }
  say();
  say(faint("aoc <command> --help shows what it takes"));
  say();
}
