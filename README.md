# ✦ Advent of Code

Any year, in any language, from one command.

```sh
aoc next 2026 --lang rust   # fetch the next unsolved day and start it
aoc test --watch            # check it against the samples as you type
aoc run                     # run it on your input
aoc submit                  # send the answer
```

## Setup

Node 26 runs the CLI. [mise](https://mise.jdx.dev) brings it, along with every
language here.

```sh
mise install                          # every language
gem install ruby-lsp                  # optional: Ruby support in editors
pnpm install                          # packages for TypeScript solutions
ln -s "$PWD/aoc" ~/.local/bin/aoc     # or call it as ./aoc
aoc login                             # paste your session cookie, once
aoc use 2026 --lang go                # what to assume from now on
```

## Commands

|          |                                                     |
| -------- | --------------------------------------------------- |
| `login`  | Save your session cookie                            |
| `new`    | Start a day, or pick one back up                    |
| `next`   | Go to the first day of a year without both stars    |
| `get`    | Fetch puzzles, inputs, samples and accepted answers |
| `read`   | Print a day's puzzle                                |
| `test`   | Check solutions against the samples                 |
| `run`    | Run solutions on your own input, timed              |
| `submit` | Send an answer, once you've confirmed it            |
| `status` | See your stars; `--force` asks the site             |
| `open`   | Open a day in the browser                           |
| `use`    | Choose the year and language to assume              |
| `langs`  | List the languages, and whether each is installed   |

They all take `[year] [day] [part]`, and `2022/8` is the same as `2022 8`. Leave
something out and it comes from the folder you're in, then from last time. For
`get`, `test` and `run`, a year alone means every day you've started in it.

## Shape

```
2026/03/
  solution.ex  solution.go  solution.py  solution.rb  solution.rs  solution.ts
  puzzle/              fetched, and ignored by git
    puzzle.md
    input.txt
    progress.json      accepted answers and past guesses
    samples/
      1.txt
      expected.json    guessed from the page; correct it when it's wrong

languages/go/          one kit per language, all alike
  language.json        how to build and run it
  harness.go           input in, answer out
  helpers.go           lines, blocks, integers, grid
  template.go.txt      a new day

cli/                   the aoc command
```

A solution is two functions, `part_one` and `part_two`, that take the input as
text and return the answer, or nothing while it's unsolved. Print whatever you
like while debugging: it never gets mixed up with the answer.

Times cover the whole process, including the language starting up.

## Adding a language

Copy a folder in `languages/` and change its four files. The CLI finds it by
itself. All it asks of a harness is to take the part as an argument, read the
input from stdin, and print the answer to stdout.

In `language.json`, `{kit}`, `{solution}`, `{binary}` and `{part}` are filled in.
`AOC_SOLUTION` and `AOC_INPUT` hold the paths of the solution and its input.

An optional `index` keeps a list of every solution, for editors that need one.
Rust does.

Rust crates go in `Cargo.toml`, for every solution to use.

## Being a good guest

There's no official API, so `aoc` reads the same pages you do. It waits three
seconds between requests, keeps what it fetches, and won't resend a guess that's
known to be wrong. Set `AOC_CONTACT` to add a way to reach you to its requests.

Puzzles and inputs [aren't ours to share](https://adventofcode.com/about), so
they stay in `puzzle/`. The session cookie is kept in `~/.config/aoc/session`,
outside the repo.

`pnpm run check` runs the types, lint, formatting and tests.
