// 2026 Day 1: Dusty Shed
// https://adventofcode.com/2026/day/1
import { integers } from "#helpers";

export function partOne(input: string) {
  return Array.from(tally(integers(input)))
    .toSorted(([, aCount], [, bCount]) => bCount - aCount)
    .slice(0, 3)
    .reduce((acc, [value]) => acc * value, 1);
}

export function partTwo(input: string) {
  return Array.from(tally(integers(input)))
    .toSorted(([, aCount], [, bCount]) => aCount - bCount)
    .slice(0, 3)
    .reduce((acc, [value]) => acc * value, 1);
}

function tally(values: number[]) {
  const tally = new Map<number, number>();
  for (const value of values) {
    let count = tally.getOrInsert(value, 1);
    tally.set(value, ++count);
  }
  return tally;
}
