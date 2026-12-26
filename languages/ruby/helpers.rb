# frozen_string_literal: true

# Splits the input into lines.
def lines(input)
  input.split("\n", -1)
end

# Splits the input into the sections between blank lines.
def blocks(input)
  input.split("\n\n", -1)
end

# Finds every integer. A dash after a digit is a range, not a sign.
def integers(input)
  input.scan(/(?<!\d)-?\d+/).map(&:to_i)
end

# Splits the input into rows of characters.
def grid(input)
  lines(input).map(&:chars)
end
