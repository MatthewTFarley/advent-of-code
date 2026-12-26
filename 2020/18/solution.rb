# frozen_string_literal: true

def part_one
  require_relative './integer_monkey_patch_1'
  lines.sum { |line| eval(line) } # rubocop:disable Security/Eval
end

def part_two
  require_relative './integer_monkey_patch_2'
  lines.sum { |line| eval(line) } # rubocop:disable Security/Eval
end

def lines
  @lines ||= file.split("\n")
end
