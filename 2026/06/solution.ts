// 2026 Day 6: Obscured Airfield
// https://adventofcode.com/2026/day/6
import * as H from "#helpers";

export function partOne(input: string) {
  const lines = H.lines(input);
  const tallies = new Map<string, number>();

  for (const line of lines) {
    const match = line.match(/(?<node>\d+)-(?<nodes>[\d+,]+)/);
    const node = match!.groups!.node;
    const nodes = match!.groups!.nodes.split(",");
    const x = tallies.getOrInsert(node, 0);
    tallies.set(node, x + nodes.length);
    nodes.forEach((n) => {
      const y = tallies.getOrInsert(n, 0);
      tallies.set(n, y + 1);
    });
  }

  const entries: [string, number][] = Array.from(tallies.entries());
  let max = ["0", 0] satisfies [string, number];
  for (const [k, v] of entries) {
    if (v > max[1]) {
      max = [k, v];
    }
  }
  console.log(max);
  return max[0];
}

export function partTwo(input: string) {
  return undefined;
}
