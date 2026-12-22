import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

/** A stand-in for the site, with a puzzle of its own. */

const page = (body: string) =>
  `<!DOCTYPE html><html><body><header><div class="user">tester</div></header><main>${body}</main></body></html>`;

const partOne = `<article class="day-desc"><h2>--- Day 1: Counting Beans ---</h2><p>Add up the <em>beans</em>. For example:</p>
<pre><code>1 &lt; 2
3
</code></pre>
<p>In this example, the sum is <code><em>6</em></code>.</p>
<p><em>What is the sum?</em></p>
</article>`;

const partTwo = `<article class="day-desc"><h2 id="part2">--- Part Two ---</h2><p>Now multiply. Here is a larger example:</p>
<pre><code>4
5
</code></pre>
<p>This makes <em><code>20</code></em>.</p>
</article>`;

const accepted = (answer: string) =>
  `<p>Your puzzle answer was <code>${answer}</code>.</p>`;

export const puzzlePage = (stars: number) =>
  page(
    [
      partOne,
      stars > 0 ? accepted("60") + partTwo : "",
      stars > 1 ? accepted("6000") : "",
    ].join("\n"),
  );

export const verdictPage = (message: string) =>
  page(`<article><p>${message}</p></article>`);

export const calendarPage = page(
  `<a aria-label="Day 1, two stars" href="/2022/day/1">1</a>
    <a aria-label="Day 2, one star" href="/2022/day/2">2</a>
    <a aria-label="Day 3" href="/2022/day/3">3</a>`,
);

export const INPUT = "10\n20\n30\n";
export const SESSION = "0123456789abcdef0123456789abcdef";

export async function startSite() {
  const requests: string[] = [];
  let stars = 0;
  /** How the site replies to an answer: directly, or in some other way. */
  const replies = {
    style: "page" as "page" | "bare" | "redirect" | "broken" | "ignored",
  };

  const server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      requests.push(`${request.method} ${request.url} ${body}`.trim());
      const isKnown = request.headers.cookie === `session=${SESSION}`;
      const reply = (text: string, status = 200) =>
        response.writeHead(status).end(text);

      if (request.url?.endsWith("/input")) {
        return isKnown ? reply(INPUT) : reply("Please log in", 400);
      }
      if (request.url === "/result") {
        return reply(verdictPage("That's the right answer!"));
      }
      if (request.url?.endsWith("/answer")) {
        // A form labelled in any other way is ignored.
        const type = request.headers["content-type"];
        const isForm = type === "application/x-www-form-urlencoded";
        if (replies.style === "ignored" || !isForm) {
          const location = request.url.replace(/\/answer$/, "");
          return response.writeHead(302, { location }).end();
        }
        if (replies.style === "broken") return reply("Bad form", 400);
        if (replies.style === "redirect") {
          return response.writeHead(303, { location: "/result" }).end();
        }
        if (replies.style === "bare") {
          return reply("<article><p>That's the right answer!</p></article>");
        }
        const form = new URLSearchParams(body);
        const right = { 1: "60", 2: "6000" }[Number(form.get("level"))];
        if (form.get("answer") !== right) {
          return reply(
            verdictPage(
              "That's not the right answer; your answer is too high. Please wait one minute before trying again.",
            ),
          );
        }
        stars++;
        return reply(verdictPage("That's the right answer!"));
      }
      if (/\/day\/\d+$/.test(request.url ?? ""))
        return reply(puzzlePage(stars));
      return reply(calendarPage);
    });
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  const { port } = server.address() as AddressInfo;
  return {
    requests,
    replies,
    url: `http://127.0.0.1:${port}`,
    stop: () => server.close(),
  };
}
