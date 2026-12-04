import { getData } from "../input.ts";

const data = getData();

const patterns = data.split("\r\n");

const checkPattern = (barcode: string, size: number) => {
  for (let i = 0; i < size; i++) {
    let char = "?";
    for (let j = i; j < barcode.length; j += size) {
      if (barcode[j] !== "?") {
        if (char === "?") {
          char = barcode[j];
        } else if (char !== barcode[j]) {
          return false;
        }
      }
    }
  }

  return true;
};

const trimStart = (barcode: string) => {
  let start = 0;
  while (start < barcode.length && barcode[start] === "?") {
    start++;
  }

  return barcode.slice(start);
};

let solution1 = 0;

patterns.forEach((pattern) => {
  const trimmedPattern = trimStart(pattern);

  if (trimmedPattern.length === 0) {
    solution1 += 1;
    return;
  }
  for (let i = 1; i < patterns.length; i++) {
    if (checkPattern(trimmedPattern, i)) {
      solution1 += i;
      break;
    }
  }
});

console.log("Solution 1 - ", solution1);

let solution2 = 0;

const largeBarcode = patterns.join("");

for (let i = 1; i < patterns.length; i++) {
  if (checkPattern(largeBarcode, i)) {
    solution2 = i;
    break;
  }
}

console.log("Solution 2 - ", solution2);
