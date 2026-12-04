import { getData } from "../input.ts"

const data = getData()

const pattern = ['r', 'o', 'y', 'g', 'b', 'v']

let position = 0

let solution1 = 0
for (let commandIndex = 0; commandIndex < data.length; commandIndex++) {

    let nextPosition = pattern.indexOf(data[commandIndex])

    if (nextPosition <= position) {
        nextPosition += pattern.length
    }
    console.log('step ', commandIndex, nextPosition - position)
    solution1 += nextPosition - position

    position = nextPosition % pattern.length
}

console.log('Solution 1 - ', solution1)



function findDistance(instructions: string[]): number {
    const sequence = ['r', ...instructions];

    return sequence.slice(1).reduce((total, current, i) => {
        const x = pattern.indexOf(sequence[i]);
        const y = pattern.indexOf(current);

        return total + ((y - x + 6) % 6 || 6);
    }, 0);
}

const chars = data.split('')
let solution2 = findDistance(
        [...chars].sort(
            (a, b) => (pattern.indexOf(b) || 6) - (pattern.indexOf(a) || 6)
        )
    )
console.log('Solution 2 - ', solution2)
