package aoc

import (
	"regexp"
	"strconv"
	"strings"
)

var integer = regexp.MustCompile(`-?\d+`)

// Lines splits the input into lines.
func Lines(input string) []string {
	return strings.Split(input, "\n")
}

// Blocks splits the input into the sections between blank lines.
func Blocks(input string) []string {
	return strings.Split(input, "\n\n")
}

// Integers finds every integer. A dash after a digit is a range, not a sign.
func Integers(input string) []int {
	found := []int{}
	for _, at := range integer.FindAllStringIndex(input, -1) {
		start, end := at[0], at[1]
		if input[start] == '-' && start > 0 && input[start-1] >= '0' && input[start-1] <= '9' {
			start++
		}
		number, err := strconv.Atoi(input[start:end])
		if err != nil {
			panic(err)
		}
		found = append(found, number)
	}
	return found
}

// Grid splits the input into rows of characters.
func Grid(input string) [][]rune {
	rows := [][]rune{}
	for _, line := range Lines(input) {
		rows = append(rows, []rune(line))
	}
	return rows
}
