import { spawn } from "node:child_process";
import { say } from "../paint.ts";
import type { Command } from "../request.ts";

export default {
  summary: "Open a day in the browser",
  usage: "[year] [day]",
  async run({ day }) {
    const opener = process.platform === "darwin" ? "open" : "xdg-open";
    say(day.url);
    spawn(opener, [day.url], { detached: true, stdio: "ignore" })
      .on("error", () => {})
      .unref();
  },
} satisfies Command;
