// 2026 Day 5: Rhythmic Factory
// https://adventofcode.com/2026/day/5
import * as H from "#helpers";

export function partOne(input: string) {
  const answer = new Answer();
  const operations = buildOperations(input);

  for (let i = 0; i < operations.length; i++) {
    const op1 = operations[i];
    if (op1 instanceof Concat && op1.val1) {
      for (let j = 0; j < operations.length; j++) {
        const op2 = operations[j];
        for (let k = 0; k < operations.length; k++) {
          const op3 = operations[k];
          const ops = new Operations([op1, op2, op3]);
          answer.set(Number(ops.exec()), ops.raw());
        }
      }
    }
  }
  if ("DEBUG" in process.env) console.log(answer.format());
  return answer.get();
}

export function partTwo(input: string) {
  return undefined;
}

function parseInput(input: string) {
  return H.lines(input)[0].split(" ");
}

function buildOperations(input: string) {
  return parseInput(input).map((b) => {
    let [raw, operator, val1, val2] = b.match(standardPattern) || [];

    if (!raw) {
      [raw, val1, operator, val2] = b.match(replaceInfixPattern) || [];
    }

    if (!raw) {
      throw new Error(`UNKNOWN ${b}`);
    }

    switch (operator) {
      case "bksp":
        return new Backspace(raw, val1);
      case "":
      case undefined:
        return new Concat(raw, val1);
      case "/":
        return new Divide(raw, val1);
      case "*":
        return new Multiply(raw, val1);
      case "oct":
        return new Octal(raw, val1);
      case "->":
        return new ReplaceAll(raw, val1, val2);
      default:
        throw new Error(`UNMATCHED ${operator}`);
    }
  });
}

class Answer {
  #map: Map<number, string> = new Map();

  set = (k: number, v: string) => this.#map.set(k, v);

  format = () =>
    new Map(Array.from(this.#map).toSorted(([k1], [k2]) => k1 - k2));

  get = () =>
    Array.from(this.#map.keys()).reduce((total, num) => total + num, 0);
}

class Operations {
  ops: Operation[];

  constructor(ops: Operation[]) {
    this.ops = ops;
  }

  exec = () => this.ops.reduce((val, op) => op.exec(val), "");

  raw = () => this.ops.map((o) => o.raw).join("");
}

abstract class Operation {
  raw: string;
  val1: string | undefined;
  val2: string | undefined;
  abstract exec: (val: string) => string;

  constructor(raw: string, val1?: string, val2?: string) {
    this.raw = raw;
    this.val1 = val1;
    this.val2 = val2;
  }
}

class Backspace extends Operation {
  exec = (val: string) => val.slice(0, val.length - 1);
}
class Concat extends Operation {
  exec = (val: string) => val + this.val1;
}
class Divide extends Operation {
  exec = (val: string) => String(Math.floor(Number(val) / Number(this.val1)));
}
class Multiply extends Operation {
  exec = (val: string) => String(Number(val) * Number(this.val1));
}
class Octal extends Operation {
  exec = (val: string) => Number(val).toString(8);
}
class ReplaceAll extends Operation {
  exec = (val: string) => val.replaceAll(this.val1!, this.val2!);
}
const replaceInfixPattern = /\[(\d+)(->)(\d+)\]/;
const standardPattern = /\[(\*|\/|bksp|oct|.{0})?(\d+)?,?(\d+)?\]/;
