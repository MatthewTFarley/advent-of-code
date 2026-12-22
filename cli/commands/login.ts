import { askSecret } from "../ask.ts";
import { faint, green, headline, say } from "../paint.ts";
import { Problem } from "../problem.ts";
import type { Command } from "../request.ts";
import { SESSION, writeSession } from "../session.ts";
import { checkSession } from "../site.ts";

export default {
  summary: "Save your session cookie",
  usage: "",
  async run() {
    headline("Login");
    say(
      "Log in at https://adventofcode.com, then open the developer tools and",
    );
    say(
      "copy the value of the cookie named session (Application or Storage tab).",
    );
    say();
    const session = (
      await askSecret("Paste it here (it stays hidden):")
    ).replace(/^session=/, "");
    if (!/^[\w-]{20,}$/.test(session)) {
      throw new Problem("That doesn't look like a session cookie.");
    }
    await checkSession(session);
    writeSession(session);
    say(`${green("✓")} Logged in ${faint(`saved to ${SESSION}`)}`);
  },
} satisfies Command;
