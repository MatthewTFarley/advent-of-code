// 2026 Day 3: Foggy Forest
// https://adventofcode.com/2026/day/3
import { grid } from "#helpers";

export function partOne(input: string) {
  return getCount(input)[0];
}

export function partTwo(input: string) {
  return getCount(input).reduce((total, count) => total + count, 0);
}

function getCount(input: string): [count: number, rotatedCount: number] {
  let count = 0;
  let rotatedCount = 0;
  const land: Grid<string> = grid(input);
  for (let y = 0; y < land.length - 1; y++) {
    const row = land[y];
    for (let x = 0; x < row.length - 1; x++) {
      const point: Point = { x, y };
      const square = toSquare(land, point);
      if (isTreeSquare(square)) count++;
      rotatedCount += getRotatedTreeSquareCount(square);
      let innerSquare = square;
      do {
        innerSquare = getInnerSquare(innerSquare);
        if (isTreeSquare(innerSquare)) count++;
        rotatedCount += getRotatedTreeSquareCount(innerSquare);
      } while (innerSquare.length > 1);
    }
  }

  return [count, rotatedCount];
}

function getRotatedTreeSquareCount<T>(grid: Grid<T>): number {
  let count = 0;
  const lastIndex = grid.length - 1;
  const outer = {
    tl: { y: 0, x: 0 },
    tr: { y: 0, x: lastIndex },
    br: { y: lastIndex, x: lastIndex },
    bl: { y: lastIndex, x: 0 },
  };
  for (let x = 0; x < lastIndex; x++) {
    const inner = {
      tl: { y: 0, x },
      tr: { y: x, x: lastIndex },
      br: { y: lastIndex, x: lastIndex - x },
      bl: { y: lastIndex - x, x: 0 },
    };
    if (
      (inner.tl.x === outer.tl.x && inner.tl.y === outer.tl.y) ||
      (inner.tr.x === outer.tr.x && inner.tr.y === outer.tr.y) ||
      (inner.br.x === outer.br.x && inner.br.y === outer.br.y) ||
      (inner.bl.x === outer.bl.x && inner.bl.y === outer.bl.y)
    ) {
      continue;
    }

    const tl = grid[inner.tl.y][inner.tl.x];
    const tr = grid[inner.tr.y][inner.tr.x];
    const br = grid[inner.br.y][inner.br.x];
    const bl = grid[inner.bl.y][inner.bl.x];

    if ([tl, tr, br, bl].every(isTree)) count++;
  }
  return count;
}

function toSquare<T>(g: Grid<T>, { x, y }: Point): Grid<T> {
  const rowCount = g.length - y;
  const columnCount = g[y].length - x;
  const sideLength = Math.min(rowCount, columnCount);
  const clamped = g
    .slice(y, y + sideLength)
    .map((row) => row.slice(x, x + sideLength));
  return clamped;
}

function getInnerSquare<T>(g: Grid<T>): Grid<T> {
  return g.slice(0, g.length - 1).map((row) => row.slice(0, row.length - 1));
}

function isTreeSquare<T>(g: Grid<T>): boolean {
  if (g.length === 1 && g[0].length === 1) return false;
  const first = 0;
  const last = g.length - 1;
  return [g[first][first], g[first][last], g[last][last], g[last][first]].every(
    isTree,
  );
}

function isTree(x: unknown): boolean {
  return x === "#";
}

type Grid<T> = T[][];

interface Point {
  x: number;
  y: number;
}
