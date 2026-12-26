# frozen_string_literal: true

def part_one
  get_nth_number(2020)
end

def part_two
  get_nth_number(30_000_000)
end

def get_nth_number(n)
  cache = {}
  numbers.each.with_index(1) do |num, index|
    cache[num] ||= []
    cache[num] << index
  end
  numbers.length.next.upto(n).each do |index|
    last_num = numbers.last
    occurrences = cache[last_num]
    next_num = occurrences.length == 1 ? 0 : occurrences.reduce(:-)
    cache[next_num] ||= []
    cache[next_num].unshift(index)
    cache[next_num].pop if cache[next_num].length > 2
    numbers << next_num
  end
  numbers.last
end

def numbers
  @numbers ||= IO.readlines(INPUT_PATH, chomp: true).first.split(',').map(&:to_i)
end
