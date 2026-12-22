import { isInstalled, languages } from "../languages.ts";
import { faint, green, headline, say, soft } from "../paint.ts";
import type { Command } from "../request.ts";

export default {
  summary: "List the languages, and whether each is installed",
  usage: "",
  async run() {
    headline("Languages");
    for (const language of languages) {
      const { name, aliases, build, run } = language;
      const found = isInstalled(language);
      const names = [language.id, ...aliases].join(" ").padEnd(16);
      const need = found ? "" : `needs ${(build ?? run)[0]}: mise install`;
      say(
        `${found ? green("✓") : faint("·")} ${name.padEnd(11)} ${soft(names)} ${faint(need)}`.trimEnd(),
      );
    }
    say();
  },
} satisfies Command;
