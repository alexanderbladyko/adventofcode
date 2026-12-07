
import { getData } from "../input.ts";
import { init } from "z3-solver";

type Point = [number, number];

type BetweenInstruction = {
  type: "between";
  from: string;
  to: string;
};

type DistanceInstruction = {
  type: "distance";
  delta: Point;
  from: string;
};

type Instruction = BetweenInstruction | DistanceInstruction;

const rows = getData().trim().split(/\r?\n/);

const positions = new Map<string, Point>();
const instructions: [string, Instruction][] = [];

rows.forEach((row) => {
  const [location, instruction] = row.split(" is ");

  if (instruction.startsWith("between")) {
    const [from, to] = instruction.slice(8).split(" and ");

    instructions.push([location, {
      type: "between",
      from,
      to,
    }]);
  } else if (instruction.startsWith("at")) {
    const [x, y] = instruction.slice(3).split(",");

    positions.set(location, [
      parseInt(x, 10),
      parseInt(y, 10),
    ]);
  } else {
    const [delta, from] = instruction.split(" from ");
    const [x, y] = delta.split(",");

    instructions.push([location, {
      type: "distance",
      delta: [parseInt(x, 10), parseInt(y, 10)],
      from,
    }]);
  }
});

const { Context } = await init();
const ctx = new Context("main");
const solver = new ctx.Solver();

const variables = new Map<string, {
  x: ReturnType<typeof ctx.Real.const>;
  y: ReturnType<typeof ctx.Real.const>;
}>();

function getOrCreate(location: string) {
  let vars = variables.get(location);

  if (!vars) {
    vars = {
      x: ctx.Real.const(`${location}_X`),
      y: ctx.Real.const(`${location}_Y`),
    };

    variables.set(location, vars);
  }

  return vars;
}

instructions.forEach(([location, instruction]) => {
  const { x, y } = getOrCreate(location);

  if (instruction.type === "distance") {
    const from = getOrCreate(instruction.from);
    const [dx, dy] = instruction.delta;

    solver.add(
      x.eq(from.x.add(ctx.Real.val(dx))),
      y.eq(from.y.add(ctx.Real.val(dy))),
    );
  } else {
    const from = getOrCreate(instruction.from);
    const to = getOrCreate(instruction.to);

    solver.add(
      x.mul(2).eq(from.x.add(to.x)),
      y.mul(2).eq(from.y.add(to.y)),
    );
  }
});

positions.forEach(([px, py], location) => {
  const { x, y } = getOrCreate(location);

  solver.add(
    x.eq(ctx.Real.val(px)),
    y.eq(ctx.Real.val(py)),
  );
});


const result = await solver.check();

if (result === "sat") {
  const model = solver.model();
 
  {
    const { x, y } = getOrCreate("SHOVEL");

    console.log(
      "Solution 1 -",
      [parseInt(model.eval(x).toString(), 10),
      parseInt(model.eval(y).toString(), 10)].join(','),
    );
  }

  {
    const model = solver.model();
    const { x, y } = getOrCreate("X");

    
    console.log(
      "Solution 2 -",
      [parseInt(model.eval(x).toString(), 10),
      parseInt(model.eval(y).toString(), 10)].join(','),
    );
  }
} else {
  console.log("No solution exists");
}
