import { getData } from "../input.ts";

type Point = { x: number; y: number };
type Shape = "|" | "-" | "F" | "7" | "L" | "J";
type Cell = Shape | "#";

const SHAPES: Record<Shape, [number, Set<string>]> = {
  "|": [2, new Set(["U", "D"])],
  "-": [3, new Set(["L", "R"])],
  F: [5, new Set(["D", "R"])],
  "7": [7, new Set(["D", "L"])],
  L: [11, new Set(["U", "R"])],
  J: [13, new Set(["U", "L"])],
};

const DIRS: Record<string, Point> = {
  R: { x: 1, y: 0 },
  D: { x: 0, y: 1 },
  L: { x: -1, y: 0 },
  U: { x: 0, y: -1 },
};

const DIRECTIONS = Object.keys(DIRS);

const CONN: Record<Cell, Set<string>> = {
  ...Object.fromEntries(
    Object.entries(SHAPES).map(([shape, [, dirs]]) => [shape, dirs]),
  ),
  "#": new Set(),
} as Record<Cell, Set<string>>;

const FITS: Record<Shape, Record<string, Set<Cell>>> =
  Object.fromEntries(
    Object.entries(SHAPES).map(([shape]) => [
      shape,
      Object.fromEntries(
        DIRECTIONS.map((d) => [
          d,
          new Set(
            (Object.keys(CONN) as Cell[]).filter(
              (target) =>
                CONN[shape as Shape].has(d) ===
                CONN[target].has(opposite(d)),
            ),
          ),
        ]),
      ),
    ]),
  ) as Record<Shape, Record<string, Set<Cell>>>;

function opposite(dir: string): string {
  return ({ U: "D", D: "U", L: "R", R: "L" })[dir]!;
}

function key(p: Point): string {
  return `${p.x},${p.y}`;
}

function add(p: Point, dir: string): Point {
  const d = DIRS[dir];
  return { x: p.x + d.x, y: p.y + d.y };
}

function subtract(a: Point, b: Point): Point {
  return { x: a.x - b.x, y: a.y - b.y };
}

function equal(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

function isDirection(p: Point): boolean {
  return DIRECTIONS.some((d) => equal(p, DIRS[d]));
}

type Domain = Map<string, Set<Shape>>;

function cut(dom: Domain): string[] | null {
  const adj = new Map<string, string[]>();

for (const [p, shapes] of dom.entries()) {
  const point = parsePoint(p);

  adj.set(
    p,
    DIRECTIONS
      .filter((d) =>
        ![...shapes].some((s) => !CONN[s].has(d)),
      )
      .map((d) => key(add(point, d))),
  );
}

  const todo: string[] = [];
  const seen = new Set<string>();

  for (const a of dom.keys()) {
    const neighbors = adj.get(a)!;

    if (neighbors.length !== 1 || seen.has(a)) {
      continue;
    }

    let prev = a;
    let b = neighbors[0];
    const path = new Set([a]);

    while (adj.get(b)?.length === 2) {
      path.add(b);

      const next = adj.get(b)!.filter((q) => q !== prev)[0];
      prev = b;
      b = next;
    }

    for (const p of [...path, b]) {
      seen.add(p);
    }

    const delta = subtract(parsePoint(b), parsePoint(a));

    if (
      isDirection(delta) &&
      path.size + 1 < dom.size
    ) {
      const dir = DIRECTIONS.find((d) => equal(DIRS[d], delta))!;

      dom.set(
        a,
        new Set([...dom.get(a)!].filter((s) => !CONN[s].has(dir))),
      );

      dom.set(
        b,
        new Set(
          [...dom.get(b)!].filter((s) => !CONN[s].has(opposite(dir))),
        ),
      );

      for (const q of [a, b]) {
        const p = parsePoint(q);

        for (const d of DIRECTIONS) {
          const neighbor = key(add(p, d));
          if (dom.has(neighbor)) {
            todo.push(neighbor);
          }
        }
      }
    }
  }

  const ring = [...dom.keys()].filter(
    (p) => adj.get(p)!.length === 2 && !seen.has(p),
  );

  if (ring.length > 0) {
    const start = ring[0];
    let prev = start;
    let b = adj.get(start)![0];
    let size = 1;

    while (b !== start) {
      const next = adj.get(b)!.filter((q) => q !== prev)[0];
      prev = b;
      b = next;
      size++;
    }

    if (size !== dom.size) {
      return null;
    }
  }

  return todo;
}

function parsePoint(k: string): Point {
  const [x, y] = k.split(",").map(Number);
  return { x, y };
}

function fill(
  domain: Domain,
  todo: string[],
  loop: boolean,
): Domain | null {
  const dom = new Map(
    [...domain].map(([p, v]) => [p, new Set(v)]),
  );

  while (todo.length > 0) {
    const p = todo.pop()!;
    const point = parsePoint(p);

    const keep = new Set(
      [...dom.get(p)!].filter((s) =>
        DIRECTIONS.every((d) => {
          const neighbor = key(add(point, d));
          const candidates = dom.get(neighbor) ?? new Set<Cell>(["#"]);

          return [...candidates].some((t) => FITS[s][d].has(t));
        }),
      ),
    );

    if (keep.size === 0) {
      return null;
    }

    const previous = dom.get(p)!;

    if (
      keep.size !== previous.size ||
      [...keep].some((s) => !previous.has(s))
    ) {
      dom.set(p, keep);

      for (const d of DIRECTIONS) {
        const neighbor = key(add(point, d));

        if (dom.has(neighbor)) {
          todo.push(neighbor);
        }
      }
    }

    if (todo.length === 0 && loop) {
      const next = cut(dom);

      if (next === null) {
        return null;
      }

      todo.push(...next);
    }
  }

  const openCells = [...dom].filter(([, v]) => v.size > 1);

  if (!loop || openCells.length === 0) {
    return dom;
  }

  const [p, candidates] = openCells.reduce((best, current) =>
    current[1].size < best[1].size ? current : best,
  );

  for (const s of [...candidates].sort()) {
    const nextDomain = new Map(dom);
    nextDomain.set(p, new Set([s]));

    const point = parsePoint(p);
    const nextTodo = [
      p,
      ...DIRECTIONS
        .map((d) => key(add(point, d)))
        .filter((q) => dom.has(q)),
    ];

    const result = fill(nextDomain, nextTodo, loop);

    if (result) {
      return result;
    }
  }

  return null;
}

function solve(data: string, loop: boolean): number {
  const dom: Domain = new Map();

  for (const [y, row] of data.split("\n").entries()) {
    for (const [x, ch] of row.trimEnd().split("").entries()) {
      if (ch === "#") {
        continue;
      }

      const shapes =
        ch === "."
          ? new Set(Object.keys(SHAPES) as Shape[])
          : new Set([ch as Shape]);

      dom.set(key({ x, y }), shapes);
    }
  }

  const result = fill(dom, [...dom.keys()], loop);

  if (!result) {
    throw new Error("No solution found");
  }

  let total = 0;

  for (const [p, shapes] of result) {
    if (shapes.size !== 1) {
      continue;
    }

    const point = parsePoint(p);
    const shape = [...shapes][0];

    total +=
      SHAPES[shape][0] *
      (1 + point.y + 1000 * point.x);
  }

  return total;
}

function timer<T extends (...args: any[]) => number>(
  fn: T,
): T {
  return ((...args: Parameters<T>) => {
    const start = performance.now();
    const result = fn(...args);
    const duration = (performance.now() - start) / 1000;


    const units = [
      ["ns", 1e9],
      ["us", 1e6],
      ["ms", 1e3],
      ["s", 1],
    ] as const;

    const unit =
      units.find(([, multiplier]) => duration * multiplier >= 1e-3) ??
      units[0];



    return result;
  }) as T;
}

const part_1 = timer((data: string) => solve(data, false));
const part_2 = timer((data: string) => solve(data, true));

const input = getData();

console.log('Solution 1 - ', part_1(input))
console.log('Solution 2 - ', part_2(input))