# frozen_string_literal: true

def part_one
  XmasDecryption.new.target
end

def part_two
  XmasDecryption.new.decrypt
end

class XmasDecryption
  OFFSET = 25

  def decrypt
    (0..input.length - 2).each do |starting|
      (starting + 1..input.length.pred).each do |ending|
        numbers = input[starting..ending]
        return numbers.min + numbers.max if numbers.sum == target
      end
    end

    raise DecryptionError, 'Unable to decrypt.'
  end

  def target
    @target ||=
      input[offset..].find.with_index(offset) do |num, index|
        input[index - offset...index].combination(2).map(&:sum).none? { |sum| sum == num }
      end
  end

  private

  def offset
    OFFSET
  end

  def input
    @input ||= IO.readlines(INPUT_PATH).map(&:to_i)
  end
end
