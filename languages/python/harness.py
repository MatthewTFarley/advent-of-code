"""Reads the input from stdin, runs one part of a solution, and prints its answer.

Anything the solution prints goes to stderr.
"""

import runpy
import sys

part, solution = sys.argv[1:]
stdout, sys.stdout = sys.stdout, sys.stderr

parts = runpy.run_path(solution)
solve = parts.get({"1": "part_one", "2": "part_two"}[part])
answer = solve(sys.stdin.read().rstrip("\n")) if solve else None

if answer is not None:
    print(answer, file=stdout)
