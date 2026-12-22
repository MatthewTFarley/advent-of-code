// Reads the input from stdin, runs one part of a solution, and prints its answer.
// Anything the solution prints goes to stderr.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [part, solution] = process.argv.slice(2);
console.log = console.info = console.debug = console.error;

const parts = await import(pathToFileURL(resolve(solution)).href);
const solve = { "1": parts.partOne, "2": parts.partTwo }[part];
const answer = await solve?.(readFileSync(0, "utf8").replace(/\n+$/, ""));

if (answer !== undefined && answer !== null) {
  process.stdout.write(`${answer}\n`);
}
