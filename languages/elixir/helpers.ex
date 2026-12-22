defmodule Helpers do
  @doc "Splits the input into lines."
  def lines(input), do: String.split(input, "\n")

  @doc "Splits the input into the sections between blank lines."
  def blocks(input), do: String.split(input, "\n\n")

  @doc "Finds every integer. A dash after a digit is a range, not a sign."
  def integers(input) do
    ~r/(?<!\d)-?\d+/
    |> Regex.scan(input)
    |> Enum.map(fn [number] -> String.to_integer(number) end)
  end

  @doc "Splits the input into rows of characters."
  def grid(input), do: input |> lines() |> Enum.map(&String.graphemes/1)
end
