# Reads the input from stdin, runs one part of a solution, and prints its answer.
# Anything the solution prints goes to stderr.

[part, solution] = System.argv()
stdio = Process.group_leader()
Process.group_leader(self(), Process.whereis(:standard_error))

Code.require_file("helpers.ex", __DIR__)

# A half-written solution is full of unused names; only mention what matters.
{result, diagnostics} =
  Code.with_diagnostics(fn ->
    try do
      {:ok, Code.require_file(solution)}
    rescue
      error -> {:error, error}
    end
  end)

for diagnostic <- diagnostics, not String.contains?(diagnostic.message, "unused") do
  Code.print_diagnostic(diagnostic)
end

with {:error, error} <- result do
  IO.puts(Exception.message(error))
  System.halt(1)
end

input =
  case IO.read(stdio, :eof) do
    :eof -> ""
    text -> String.trim_trailing(text, "\n")
  end

name = %{"1" => :part_one, "2" => :part_two}[part]
answer = if function_exported?(Solution, name, 1), do: apply(Solution, name, [input])

unless is_nil(answer), do: IO.puts(stdio, to_string(answer))
