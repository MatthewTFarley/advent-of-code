import { lines as toLines } from "#helpers";
import { identity, reverse } from "ramda";

export function partOne(input: string): number {
  return findTotal(input);
}

export function partTwo(input: string): number {
  return findTotal(input, (line) => {
    return [
      ["one", "one1one"],
      ["two", "two2two"],
      ["three", "three3three"],
      ["four", "four4four"],
      ["five", "five5five"],
      ["six", "six6six"],
      ["seven", "seven7seven"],
      ["eight", "eight8eight"],
      ["nine", "nine9nine"],
    ].reduce(
      (line, [target, replacement]) => line.replaceAll(target, replacement),
      line,
    );
  });
}

function findTotal(
  input: string,
  processLine: (line: string) => string = identity,
): number {
  const lines = toLines(input);

  return lines.reduce((runningTotal: number, line: string) => {
    const matches = Array.from(
      processLine(line).matchAll(/(1|2|3|4|5|6|7|8|9)/g),
    );
    const [[first]] = matches;
    const [[last]] = reverse(matches);
    return runningTotal + Number(`${first}${last}`);
  }, 0);
}
