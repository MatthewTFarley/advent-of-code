// 2026 Day 1: Dusty Shed
// https://adventofcode.com/2026/day/1
import { blocks, grid, integers, lines } from "#helpers";

export function partOne(input: string) {
  const tally = new Map<number, number>();
  for (const item of lines(input)) {
    let count = tally.getOrInsert(Number(item), 1);
    tally.set(Number(item), ++count);
  }
  return Array.from(tally)
    .toSorted(([, aCount], [, bCount]) => bCount - aCount)
    .slice(0, 3)
    .reduce((acc, [item]) => acc * item, 1);
}

export function partTwo(input: string) {
  return undefined;
}
