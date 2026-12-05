import { getData } from "../input.ts";

const data = getData();

const buttonCmds = data.split(" ");

type Instruction = (val: number) => number;

const buttons: Instruction[] = buttonCmds.map((cmd) => {
  const stripped = cmd.slice(1, -1);

  if (stripped === "oct") {
    return (val: number) => parseInt(val.toString(8), 10);
  }

  if (stripped === "bksp") {
    return (val: number) => Math.floor(val / 10);
  }

  if (stripped[0] === "*") {
    const num = parseInt(stripped.slice(1), 10);
    return (val: number) => val * num;
  }

  if (stripped[0] === "/") {
    const num = parseInt(stripped.slice(1), 10);
    return (val: number) => Math.floor(val / num);
  }

  if (stripped.slice(1, 3) === "->") {
    const num = stripped.slice(3, 4);
    return (val: number) =>
      parseInt(val.toString().replaceAll(stripped[0], num), 10);
  }

  return (val: number) => val * 10 + parseInt(stripped, 10);
});

const numbers1 = new Set<number>();

for (let i = 0; i < buttons.length; i++) {
  for (let j = 0; j < buttons.length; j++) {
    for (let k = 0; k < buttons.length; k++) {
      let val = 0;
      val = buttons[i](val);
      val = buttons[j](val);
      val = buttons[k](val);
      // console.log(buttonCmds[i], buttonCmds[j], buttonCmds[k], val);
      numbers1.add(val);
    }
  }
}

console.log(
  "Solution 1 - ",
  numbers1.values().reduce((acc, val) => acc + val, 0),
);

const numbers2 = new Set<number>([0]);

const press = (start: number, instructions: Instruction[]) => {
  const queue = [start];
  for (let q = 0; q < queue.length; q++) {
    const val = queue[q];
    for (const instruction of instructions) {
      const newVal = instruction(val);
      if (newVal > 9999 || numbers2.has(newVal)) {
        continue;
      }
      numbers2.add(newVal);
      queue.push(newVal);
    }
  }
};

press(0, buttons);

console.log(
  "Solution 2 - ",
  numbers2.values().reduce((acc, val) => acc + val, 0),
);
