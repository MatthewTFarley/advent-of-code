const enabled = process.env.FORCE_COLOR
  ? true
  : process.stdout.isTTY && !process.env.NO_COLOR;

const paint = (code: string) => (text: string | number) =>
  enabled ? `\x1b[${code}m${text}\x1b[0m` : String(text);

export const bold = paint("1");
export const faint = paint("38;5;240");
export const soft = paint("38;5;250");
export const gold = paint("38;5;221");
export const silver = paint("38;5;152");
export const green = paint("38;5;114");
export const red = paint("38;5;203");

export const say = (text = "") => console.log(text ? `  ${text}` : "");

/** A heading with room to breathe above it. */
export const headline = (label: string, title = "") => {
  say();
  say(`${gold("✦")} ${bold(label)}  ${soft(title)}`.trimEnd());
  say();
};

export function duration(milliseconds: number): string {
  return milliseconds < 1000
    ? `${Math.round(milliseconds)} ms`
    : `${(milliseconds / 1000).toFixed(2)} s`;
}

/** Stars for one day: both, one, started, or untouched. */
export function star(count: number, started = false): string {
  if (count >= 2) return gold("★");
  if (count === 1) return silver("☆");
  return started ? soft("•") : faint("·");
}
