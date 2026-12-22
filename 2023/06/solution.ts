import { multiply, zip } from "ramda";
import { lines as toLines } from "#helpers";

export function partOne(input: string) {
  const [times, distances] = toLines(input).map((line) =>
    line.split(/:\s+/)[1].split(/\s+/).map(Number),
  );
  return zip(times, distances).map(findSuccesses).reduce(multiply, 1);
}

export function partTwo(input: string) {
  const [time, distance] = toLines(input).map(joinAsNumber);
  return findSuccesses([time, distance]);
}

function joinAsNumber(line: string): number {
  return Number(line.split(/:\s+/)[1].split(/\s+/).join(""));
}

function findSuccesses([time, distance]: [number, number]): number {
  let successCount = 0;
  for (let i = 0; i < time; i++) {
    if (i * (time - i) > distance) {
      successCount++;
    }
  }
  return successCount;
}
