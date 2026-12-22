/** Splits the input into lines. */
export function lines(input: string): string[] {
  return input.split("\n");
}

/** Splits the input into the sections between blank lines. */
export function blocks(input: string): string[] {
  return input.split("\n\n");
}

/** Finds every integer. A dash after a digit is a range, not a sign. */
export function integers(input: string): number[] {
  return (input.match(/(?<!\d)-?\d+/g) ?? []).map(Number);
}

/** Splits the input into rows of characters. */
export function grid(input: string): string[][] {
  return lines(input).map((line) => [...line]);
}
