import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { Problem } from "./problem.ts";

export async function confirm(question: string): Promise<boolean> {
  if (!process.stdin.isTTY) {
    throw new Problem(
      "There's nobody here to confirm. Add --yes to skip that.",
    );
  }
  const prompt = createInterface(process.stdin, process.stdout);
  const reply = await prompt.question(`  ${question} [y/N] `);
  prompt.close();
  return /^y(es)?$/i.test(reply.trim());
}

/** Reads a line without echoing it. Also accepts piped input. */
export async function askSecret(question: string): Promise<string> {
  process.stdout.write(`  ${question} `);
  const silence = new Writable({ write: (_chunk, _encoding, done) => done() });
  const prompt = createInterface({
    input: process.stdin,
    output: silence,
    terminal: process.stdin.isTTY,
  });
  const reply = await prompt.question("");
  prompt.close();
  process.stdout.write("\n");
  return reply.trim();
}
