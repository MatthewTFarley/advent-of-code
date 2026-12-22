import { join } from "node:path";
import { CACHE, readJson, writeJson } from "./files.ts";

/** Where you left off. */
export interface State {
  year?: number;
  day?: number;
  language?: string;
}

const STATE = join(CACHE, "state.json");
const STARS = join(CACHE, "stars.json");

export const readState = () => readJson<State>(STATE, {});

export function remember(changes: State): void {
  writeJson(STATE, { ...readState(), ...changes });
}

/** Stars as the site last reported them: year, then day. */
export type Stars = Record<string, Record<string, number>>;

export const readStars = () => readJson<Stars>(STARS, {});

export function rememberStars(year: number, stars: Stars[string]): void {
  writeJson(STARS, { ...readStars(), [year]: stars });
}
