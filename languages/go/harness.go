// Package aoc is the Go kit: the harness that runs a solution, and its helpers.
package aoc

import (
	"fmt"
	"io"
	"os"
	"strings"
)

// Solve reads the input from stdin, runs the part named by the first argument,
// and prints its answer. Anything the solution prints goes to stderr.
func Solve(partOne, partTwo func(string) any) {
	stdout := os.Stdout
	os.Stdout = os.Stderr

	input, err := io.ReadAll(os.Stdin)
	if err != nil {
		panic(err)
	}

	part := map[string]func(string) any{"1": partOne, "2": partTwo}[os.Args[1]]
	if answer := part(strings.TrimRight(string(input), "\n")); answer != nil {
		fmt.Fprintln(stdout, answer)
	}
}
