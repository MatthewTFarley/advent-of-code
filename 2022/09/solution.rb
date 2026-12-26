# frozen_string_literal: true

def part_one
  steps.each do |dir, dist|
    prop, method = case dir
                   when 'U'
                     ['y', '-']
                   when 'R'
                     ['x', '+']
                   when 'D'
                     ['y', '+']
                   when 'L'
                     ['x', '-']
                   else
                     raise StandardError
                   end

    head.send(prop)
    new_head = head.send(prop).send(method, dist)
    behind_new_head = nil

    dist.times do |i|
      head.send("#{prop}=", head.send(prop).send(method, 1))
      behind_new_head = [head.x, head.y] if i == dist.pred
    end

    head.send("#{prop}=", new_head)
    tail.x = behind_new_head.first if (tail.x - head.x).abs > 2

    tail.y = behind_new_head[1] if (tail.y - head.y).abs > 2
    cache.add([tail.x, tail.y])
  end
  pp cache
  cache.size
end

def part_two; end

Coord = Struct.new(:x, :y)

def head
  @head ||= Coord.new(0, 0)
end

def tail
  @tail ||= Coord.new(0, 0)
end

def cache
  @cache ||= Set[[0, 0]]
end

def state
  @state ||= {
    head: coord.new(0, 0),
    tail: coord.new(0, 0),
    positions: Set[[0, 0]]
  }
end

def steps
  @steps ||= input.map do |row|
    dir, dist = row.split(' ')
    [dir, dist.to_i]
  end
end

def input
  @input ||= IO.readlines(INPUT_PATH, chomp: true)
end
