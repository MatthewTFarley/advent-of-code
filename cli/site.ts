import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { CACHE, readText, writeText } from "./files.ts";
import { Problem } from "./problem.ts";
import { isLoggedIn, type Part } from "./puzzle.ts";
import { readSession, requireSession } from "./session.ts";

export const SITE = process.env.AOC_SITE ?? "https://adventofcode.com";

/** The site is one person's gift to everyone. Never ask it twice in a hurry. */
const PAUSE = Number(process.env.AOC_PAUSE ?? 3000);
const LAST_REQUEST = join(CACHE, "last-request");

/** Set AOC_CONTACT if you'd like the site's author to be able to reach you. */
const AGENT = ["aoc-cli", process.env.AOC_CONTACT].filter(Boolean).join(" ");

export const puzzleUrl = (year: number, day: number) =>
  `${SITE}/${year}/day/${day}`;

export const fetchPuzzle = (year: number, day: number) =>
  request(puzzleUrl(year, day), { session: readSession() });

export const fetchInput = (year: number, day: number) =>
  request(`${puzzleUrl(year, day)}/input`, { session: requireSession() });

export const fetchCalendar = (year: number) =>
  request(`${SITE}/${year}`, { session: requireSession(), login: true });

export const sendAnswer = (
  year: number,
  day: number,
  part: Part,
  answer: string,
) =>
  request(`${puzzleUrl(year, day)}/answer`, {
    session: requireSession(),
    body: new URLSearchParams({ level: String(part), answer }),
    login: true,
  });

/** Confirms that a cookie works before it is saved. */
export const checkSession = (session: string) =>
  request(`${SITE}/settings`, { session, login: true });

interface Options {
  session?: string;
  body?: URLSearchParams;
  /** Fail when the page comes back without a logged-in user. */
  login?: boolean;
}

const EXPIRED = "The site didn't accept your session. Run: aoc login";

async function request(url: string, options: Options): Promise<string> {
  const { session, body, login } = options;
  const idle = Date.now() - Number(readText(LAST_REQUEST) ?? 0);
  if (idle < PAUSE) await sleep(PAUSE - Math.max(idle, 0));
  writeText(LAST_REQUEST, String(Date.now()));

  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    body,
    redirect: "manual",
    headers: {
      "User-Agent": AGENT,
      ...(session && { Cookie: `session=${session}` }),
    },
  }).catch((error: Error) => {
    throw new Problem(`Couldn't reach ${SITE}: ${error.message}`);
  });

  const page = await response.text();
  if (response.status === 404) {
    throw new Problem(`${url} doesn't exist, or hasn't unlocked yet.`);
  }
  if (
    response.status === 400 ||
    (response.status >= 300 && response.status < 400)
  ) {
    throw new Problem(EXPIRED);
  }
  if (!response.ok) {
    throw new Problem(`${url} answered ${response.status}. Try again later.`);
  }
  if (login && !isLoggedIn(page)) throw new Problem(EXPIRED);
  return page;
}
