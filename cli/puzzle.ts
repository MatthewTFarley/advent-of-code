/** Everything that knows what Advent of Code's pages look like. */

export type Part = 1 | 2;
export type ByPart<T> = Partial<Record<Part, T>>;

export interface Sample {
  input: string;
  expected: ByPart<string>;
}

export interface Puzzle {
  markdown: string;
  samples: Sample[];
  answers: ByPart<string>;
}

export type Verdict =
  | { kind: "right" }
  | { kind: "wrong"; hint?: "high" | "low"; wait: number }
  | { kind: "early"; wait: number }
  | { kind: "done" }
  | { kind: "ignored" }
  | { kind: "unknown"; message: string };

const ARTICLE = /<article[^>]*>([\s\S]*?)<\/article>/g;
const EMPHASISED =
  /<code><em>([\s\S]*?)<\/em><\/code>|<em><code>([\s\S]*?)<\/code><\/em>/g;

export function parsePuzzle(html: string): Puzzle {
  const parts = articles(html);
  const accepted = [
    ...html.matchAll(/Your puzzle answer was <code>([\s\S]*?)<\/code>/g),
  ].map((match) => text(match[1]));

  return {
    markdown: `${parts.map(toMarkdown).join("\n\n")}\n`,
    samples: findSamples(parts),
    answers: byPart(accepted),
  };
}

/** Stars per day, from a year's calendar page. */
export function parseStars(html: string): Record<string, number> {
  const stars: Record<string, number> = {};
  for (const [, day, label] of html.matchAll(
    /aria-label="Day (\d+)(?:, (one|two) stars?)?"/g,
  )) {
    stars[day] = label === "two" ? 2 : label === "one" ? 1 : 0;
  }
  return stars;
}

export function parseVerdict(html: string): Verdict {
  const message = text(articles(html)[0] ?? html)
    .replace(/\s+/g, " ")
    .trim();

  if (/That's the right answer/i.test(message)) return { kind: "right" };
  if (/answer too recently/i.test(message)) {
    return { kind: "early", wait: seconds(message) };
  }
  if (/not the right answer/i.test(message)) {
    const hint = /too (high|low)/i.exec(message)?.[1].toLowerCase();
    return {
      kind: "wrong",
      hint: hint as "high" | "low" | undefined,
      wait: seconds(message),
    };
  }
  if (/solving the right level/i.test(message)) return { kind: "done" };
  if (/^-+ Day \d+:/.test(message)) return { kind: "ignored" };
  return { kind: "unknown", message };
}

export const isLoggedIn = (html: string) => /<div class="user">/.test(html);

const articles = (html: string) =>
  [...html.matchAll(ARTICLE)].map((match) => match[1]);

/**
 * The site doesn't label its samples, so this is a guess: the block that follows
 * a mention of an example, and the last emphasised code in the prose.
 */
function findSamples([one, two]: string[]): Sample[] {
  const first = one && (blocksOf(one).find(isExample) ?? blocksOf(one)[0]);
  if (!first) return [];

  const samples: Sample[] = [
    { input: first.input, expected: byPart([lastEmphasised(one)]) },
  ];
  if (!two) return samples;

  const answer = lastEmphasised(two);
  const own = blocksOf(two).find(
    (block) => isExample(block) && block.input !== first.input,
  );
  if (own) samples.push({ input: own.input, expected: { 2: answer } });
  else samples[0].expected[2] = answer;
  return samples;
}

interface Block {
  lead: string;
  input: string;
}

function blocksOf(article: string): Block[] {
  return [...article.matchAll(/<pre><code>([\s\S]*?)<\/code><\/pre>/g)].map(
    (match) => ({
      lead: text(article.slice(0, match.index).split("<p>").at(-1) ?? ""),
      input: text(match[1]).replace(/\n+$/, ""),
    }),
  );
}

const isExample = ({ lead }: Block) =>
  /example|suppose/i.test(lead) &&
  !/\b(above|same|this) example\b/i.test(lead) &&
  /:\s*$/.test(lead);

function lastEmphasised(article: string): string | undefined {
  const match = [
    ...article.replace(/<pre>[\s\S]*?<\/pre>/g, "").matchAll(EMPHASISED),
  ].at(-1);
  return match && text(match[1] ?? match[2]);
}

function byPart([one, two]: (string | undefined)[]): ByPart<string> {
  return {
    ...(one !== undefined && { 1: one }),
    ...(two !== undefined && { 2: two }),
  };
}

/** Reads "one minute", "5 minutes" or "4m 12s". */
function seconds(message: string): number {
  const left = /(?:(\d+)m )?(\d+)s left/.exec(message);
  if (left) return Number(left[1] ?? 0) * 60 + Number(left[2]);
  const wait = /wait (one|\d+) minutes?/.exec(message)?.[1];
  return wait ? (wait === "one" ? 1 : Number(wait)) * 60 : 60;
}

const ENTITIES: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&amp;": "&",
};

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity]);

function toMarkdown(article: string, index: number): string {
  const blocks: string[] = [];
  const marked = article
    .replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/g, (_, code: string) => {
      blocks.push(`\n\`\`\`\n${text(code).replace(/\n+$/, "")}\n\`\`\`\n`);
      return `\n\0${blocks.length - 1}\0\n`;
    })
    .replace(
      /<h2[^>]*>-* ?([\s\S]*?) ?-*<\/h2>/g,
      `${index === 0 ? "#" : "##"} $1\n\n`,
    )
    .replace(EMPHASISED, (_, a?: string, b?: string) => `**\`${a ?? b}\`**`)
    .replace(/<code>([\s\S]*?)<\/code>/g, "`$1`")
    .replace(/<em[^>]*>([\s\S]*?)<\/em>/g, "**$1**")
    .replace(
      /<a [^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,
      (_, href: string, label: string) =>
        `[${label}](${new URL(href, "https://adventofcode.com").href})`,
    )
    .replace(/<li>/g, "- ")
    .replace(/<\/p>/g, "\n\n");

  return text(marked)
    .replace(/\0(\d+)\0/g, (_, at: string) => blocks[Number(at)])
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
