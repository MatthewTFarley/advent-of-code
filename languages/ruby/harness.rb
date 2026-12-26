# frozen_string_literal: true

# Reads the input from stdin, runs one part of a solution, and prints its answer.
# Anything the solution prints goes to stderr.

$LOAD_PATH.unshift(__dir__)

# Solutions from before the harness read the file themselves, through this path.
INPUT_PATH = ENV.fetch('AOC_INPUT')

part, solution = ARGV
stdout = $stdout
$stdout = $stderr

require File.expand_path(solution)
name = { '1' => :part_one, '2' => :part_two }.fetch(part)
solve = method(name) if respond_to?(name, true)
answer = solve && (solve.arity == 1 ? solve.call($stdin.read.sub(/\n+\z/, '')) : solve.call)

stdout.puts(answer.to_s) unless answer.nil?
