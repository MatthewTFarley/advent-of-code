import { join, relative } from "node:path";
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

/** The last reply that made no sense, kept for a closer look. */
const LAST_REPLY = join(CACHE, "last-reply.html");

async function request(url: string, options: Options): Promise<string> {
  const { session, body, login } = options;
  const response = await send(url, session, body);
  const page = await response.text();
  const { status } = response;

  const target = response.headers.get("location");
  if (target && status >= 300 && status < 400) {
    const next = new URL(target, url);
    // Some sites answer a form by pointing at a page with the result.
    const isResult = body && next.origin === new URL(SITE).origin;
    if (!isResult || /login|auth/.test(next.pathname)) {
      throw new Problem(EXPIRED);
    }
    return request(next.href, { session });
  }
  if (status === 404) {
    throw new Problem(`${url} doesn't exist, or hasn't unlocked yet.`);
  }
  if (
    /please (log in|identify yourself)/i.test(page) &&
    (body || !response.ok)
  ) {
    throw new Problem(EXPIRED);
  }
  if (!response.ok) {
    writeText(LAST_REPLY, page);
    throw new Problem(
      `${url} answered ${status} ${response.statusText}. ` +
        `Its reply is in ${relative(process.cwd(), LAST_REPLY)}.`,
    );
  }
  if (login && !isLoggedIn(page)) throw new Problem(EXPIRED);
  return page;
}

async function send(
  url: string,
  session?: string,
  body?: URLSearchParams,
  isRetry = false,
): Promise<Response> {
  const idle = Date.now() - Number(readText(LAST_REQUEST) ?? 0);
  if (idle < PAUSE) await sleep(PAUSE - Math.max(idle, 0));
  writeText(LAST_REQUEST, String(Date.now()));

  try {
    return await fetch(url, {
      method: body ? "POST" : "GET",
      body,
      redirect: "manual",
      headers: {
        "User-Agent": AGENT,
        ...(session && { Cookie: `session=${session}` }),
        // What a browser adds when it submits the form on the puzzle's page.
        ...(body && {
          // Left alone, fetch adds a charset, and the site ignores the form.
          "Content-Type": "application/x-www-form-urlencoded",
          Origin: new URL(SITE).origin,
          Referer: url.replace(/\/answer$/, ""),
        }),
      },
    });
  } catch (error) {
    // Reading twice is harmless. An answer might have arrived, so never resend.
    if (!body && !isRetry) return send(url, session, body, true);
    const cause = (error as Error).cause as Error | undefined;
    const reason = cause?.message || (error as Error).message;
    const advice = body ? " Check the puzzle's page before trying again." : "";
    throw new Problem(`Couldn't reach ${SITE}: ${reason}.${advice}`);
  }
}
