# frozen_string_literal: true

def part_one
  adapters
    .each_cons(2)
    .group_by { |x, y| y - x }
    .values
    .map(&:count)
    .reduce(:*)
end

def part_two
  get_sum(0)
end

def adapters
  @adapters ||=
    IO
    .readlines(INPUT_PATH)
    .map(&:to_i)
    .sort
    .then { |a| [0, *a, a.last + 3] }
end

def get_sum(index, cache = {})
  adapter = adapters[index]
  cached_item = is_cached = cache[adapter]
  is_penultimate = adapter == adapters[-2]
  penultimate_sum = 1

  return cached_item || penultimate_sum if is_cached || is_penultimate

  index.next
       .upto(index + 3)
       .select { |option_index| if (option = adapters[option_index]) then (option - adapter).between?(1, 3) end }
       .each.sum { |option_index| get_sum(option_index, cache) }
       .tap { |sum| cache[adapter] = sum }
end
