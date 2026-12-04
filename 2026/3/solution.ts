import { getData } from "../input.ts"

const data = getData()

const rows = data.split('\r\n')
const N = rows.length
const M = rows[0].length

const checkRect = (startX: number, startY: number, size: number) => {
    return rows[startX][startY] === '#' && rows[startX + size][startY] === '#' && rows[startX][startY + size] === '#' && rows[startX + size][startY + size] === '#'
}

const checkRotatedRect = (startX: number, startY: number, dx: number, dy: number) => {
    const corners = [
        [startX, startY],
        [startX + dx, startY + dy],
        [startX + dx - dy, startY + dy + dx],
        [startX - dy, startY + dx],
    ]
    return corners.every(([x, y]) =>
        x >= 0 && x < M && y >= 0 && y < N && rows[y][x] === '#'
    )
}

let solution1 = 0
for (let i = 0; i < M - 1; i++) {
    for (let j = 0; j < N - 1; j++) {
        for (let k = 1; k < Math.max(Math.min(M - i, N - j), 0); k++) {
            if (checkRect(j, i, k)) {
                solution1 += 1
            }
        }
    }
}

console.log('Solution 1 - ', solution1)

let solution2 = 0
for (let y = 0; y < N - 1; y++) {
    for (let x = 0; x < M - 1; x++) {
        for (let k = 1; k < Math.min(M - x, N - y); k++) {
            for (let m = 0; m < k; m++) {
                if (checkRotatedRect(x + k - m, y, m, k - m)) {
                    solution2 += 1
                }
            }
        }
    }
}

console.log('Solution 2 - ', solution2)
