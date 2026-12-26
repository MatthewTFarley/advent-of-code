# frozen_string_literal: true

require 'json'

# 1324537 too low

def part_one
  explore_dir.values.sum do |dirsize|
    dirsize <= 100_000 ? dirsize : 0
  end
end

def part_two; end

def explore_dir(parent = '/', current = filesystem['/'], dirsizes = Hash.new(0))
  dirsizes.tap do
    current.each do |item_name, item_value|
      dirsizes[parent] +=
        if item_value.is_a?(Hash)
          explore_dir(item_name, item_value, dirsizes)
          dirsizes[item_name]
        else
          item_value
        end
    end
  end
end

def filesystem
  dirstack = []
  @filesystem ||= {}.tap do |hash|
    input.each_with_index do |line, i|
      parsed = line.split(' ')
      case parsed.first
      when 'dir', /\d+/ then next
      when '$'
        command = parsed[1]
        case command
        when 'cd'
          dir = parsed[2]
          if dir == '..'
            dirstack.pop
          else
            dirstack.push(dir)
            dirstack.reduce(hash) do |h, d|
              h[d] ||= {}
              h[d]
            end
          end
        when 'ls'
          dirstack.last
          contents = input[i.next..].take_while { |line| line[0] != '$' }
          contents.each do |content|
            size_or_dir, name = content.split(' ')
            hash.dig(*dirstack)[name] ||= if size_or_dir === 'dir'
                                            {}
                                          else
                                            size_or_dir.to_i
                                          end
          end
        end
      end
    end
  end
end

def input
  @input ||= IO.readlines(INPUT_PATH, chomp: true)
end
