// import type { Puzzle } from './types/Puzzle.ts';
// import readFile from './utils/readFile.ts';

import fs from 'fs'
import path from 'path'
import { setData } from './input.ts';

const args = process.argv.slice(2);
const dayToSolve = args[0];

console.log('Solving day ', dayToSolve)

const data = fs.readFileSync(dayToSolve + '/input.txt', { encoding: 'utf8' })
setData(data)

await import(
  `./${dayToSolve}/solution.ts`
);
