import { getData } from "../input.ts"

const data = getData()


const numbers = data.split('\r\n')

const frequencies = numbers.reduce((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1
    return acc
}, {} as Record<string, number>)
const maxValue = Math.max(...Object.values(frequencies))

let sorted: string[] = []
for (let i = maxValue; i > 0; i--) {
    sorted = [...sorted, ...Object.keys(frequencies).filter(value => frequencies[value] === i)]
}

console.log('Solution 1 - ', sorted.slice(0, 3).map(Number).reduce((acc, value) => acc * value, 1))

console.log('Solution 2 - ', sorted.slice(-3).map(Number).reduce((acc, value) => acc * value, 1))