import re


def lines(input):
    """Splits the input into lines."""
    return input.split("\n")


def blocks(input):
    """Splits the input into the sections between blank lines."""
    return input.split("\n\n")


def integers(input):
    """Finds every integer. A dash after a digit is a range, not a sign."""
    return [int(number) for number in re.findall(r"(?<!\d)-?\d+", input)]


def grid(input):
    """Splits the input into rows of characters."""
    return [list(line) for line in lines(input)]
