import { getData } from "../input.ts";

const graph = new Map<number, Set<number>>();

const link = (a: number, b: number) => {
  if (!graph.has(a)) graph.set(a, new Set());
  if (!graph.has(b)) graph.set(b, new Set());
  graph.get(a)!.add(b);
  graph.get(b)!.add(a);
};

for (const row of getData().split(/\r?\n/)) {
  if (!row.trim()) continue;
  const [a, b] = row.split("-");
  const numA = parseInt(a, 10);
  for (const numB of b.split(",")) link(numA, parseInt(numB, 10));
}

const bfs = (start: number) => {
  const dist = new Map<number, number>([[start, 0]]);
  const queue = [start];

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    const d = dist.get(node)! + 1;

    for (const next of graph.get(node)!) {
      if (dist.has(next)) continue;
      dist.set(next, d);
      queue.push(next);
    }
  }

  return dist;
};

const size = Math.round(Math.sqrt(graph.size));

const last = size - 1;

const cornerNodes = [...graph.keys()].filter((id) => graph.get(id)!.size === 2);

const [origin] = cornerNodes;
const distFromOrigin = bfs(origin);
const [sideA, sideB] = cornerNodes.filter(
  (id) => id !== origin && distFromOrigin.get(id) === last,
);

const distFromA = bfs(sideA);
const distFromB = bfs(sideB);

const coords = new Map<number, [number, number]>();
const byCell = new Map<string, number>();

for (const id of graph.keys()) {
  const x = (last + distFromOrigin.get(id)! - distFromA.get(id)!) / 2;
  const y = (last + distFromOrigin.get(id)! - distFromB.get(id)!) / 2;

  coords.set(id, [x, y]);
  byCell.set(`${x},${y}`, id);
}

const middle = byCell.get(`${last / 2},${last / 2}`);

console.log("Solution 1 -", middle);

const SYMMETRIES: ((x: number, y: number) => [number, number])[] = [
  (x, y) => [x, y],
  (x, y) => [-y, x],
  (x, y) => [-x, -y],
  (x, y) => [y, -x],
  (x, y) => [y, x],
  (x, y) => [-x, y],
  (x, y) => [-y, -x],
  (x, y) => [x, -y],
];

const ANCHORS: [number, [number, number]][] = [
  [1, [47, 30]],
  [2, [29, 59]],
  [3, [56, 35]],
];

const place = (() => {
  for (const sym of SYMMETRIES) {
    const [anchorId, [targetX, targetY]] = ANCHORS[0];
    const [ax, ay] = coords.get(anchorId)!;
    const [rx, ry] = sym(ax, ay);
    const shiftX = targetX - rx;
    const shiftY = targetY - ry;

    const apply = (id: number): [number, number] => {
      const [x, y] = coords.get(id)!;
      const [sx, sy] = sym(x, y);
      return [sx + shiftX, sy + shiftY];
    };

    const ok = ANCHORS.every(([id, [tx, ty]]) => {
      const [x, y] = apply(id);
      return x === tx && y === ty;
    });

    if (ok) {
      return apply;
    }
  }
})();

const [x2026, y2026] = place(2026);

console.log("Solution 2 -", `${x2026},${y2026}`);
