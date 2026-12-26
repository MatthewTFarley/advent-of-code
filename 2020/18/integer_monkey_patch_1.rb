# frozen_string_literal: true

class Integer
  def /(other)
    self + other
  end
end

def file
  @file ||= File.read(INPUT_PATH).gsub('+', '/')
end
