# frozen_string_literal: true

public

def part_one
  product_of_combination(2)
end

def part_two
  product_of_combination(3)
end

private

def product_of_combination(combo_size)
  File
    .open(INPUT_PATH, &:readlines)
    .map(&:to_i)
    .combination(combo_size)
    .detect(&->(combo) { Array(combo).sum.eql?(2020) })
    .reduce(1, :*)
rescue StandardError
  'Could not find a combination that sums to 2020'
end
