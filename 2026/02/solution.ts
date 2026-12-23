// 2026 Day 2: Fulminating Farmland
// https://adventofcode.com/2026/day/2
import { blocks, grid, integers, lines } from "#helpers";

const sequence = ["r", "o", "y", "g", "b", "v"];

export function partOne(input: string) {
  let position = 0;
  let totalDistance = 0;
  for (const instruction of grid(input).flat()) {
    let destination = sequence.indexOf(instruction);
    do {
      position = position === 5 ? 0 : position + 1;
      totalDistance++;
    } while (destination !== position);
  }
  return totalDistance;
}

export function partTwo(input: string) {
  let position = 0;
  let totalDistance = 0;
  const tallies = new Map<string, number>();
  const instructions = grid(input).flat();
  for (const instruction of instructions) {
    tallies.getOrInsert(instruction, 0);
    tallies.set(instruction, tallies.get(instruction)! + 1);
  }
  let [maxInstruction, maxDistance] = getMaxInstruction(tallies);

  while (tallies.size > 0) {
    do {
      [maxInstruction, maxDistance] = getMaxInstruction(tallies);
      const destination = sequence.indexOf(maxInstruction);
      do {
        position = position === 5 ? 0 : position + 1;
        totalDistance++;
      } while (destination !== position);
      tallies.set(maxInstruction, tallies.get(maxInstruction)! - 1);
    } while (tallies.get(maxInstruction)! > 0);
    tallies.delete(maxInstruction);
  }

  return totalDistance;

  function getMaxInstruction(tallies: Map<string, number>): [string, number] {
    let maxInstruction = "";
    let maxDistance = -1;
    for (const [i] of tallies) {
      const distance = getDistance(sequence[position], i);
      if (distance > maxDistance) {
        maxInstruction = i;
        maxDistance = distance;
      }
    }
    return [maxInstruction, maxDistance];
  }
}

function getDistance(a: string, b: string) {
  let distance = 0;
  let position = sequence.indexOf(a);
  let destination = sequence.indexOf(b);
  do {
    position = position === 5 ? 0 : position + 1;
    distance++;
  } while (position !== destination);
  return distance;
}
