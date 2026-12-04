# https://adventofcode.com/2025/day/1


from pathlib import Path

p = Path(__file__).with_name("input.txt")
with p.open("r") as f:
    lines = f.readlines()

position = 50

solution_1 = 0


for line in lines:
    dir, dist = line[0], int(line[1:])

    if dir == "L":
        position = (position - dist) % 100
    elif dir == "R":
        position = (position + dist) % 100

    if position == 0:
        solution_1 += 1

position = 50
solution_2 = 0

for line in lines:
    dir, dist = line[0], int(line[1:])

    for _ in range(dist):
        if dir == "L":
            position -= 1
        elif dir == "R":
            position += 1

        position = (position + 100) % 100

        if position == 0:
            solution_2 += 1


print("Solution 1 - ", solution_1)
print("Solution 2 - ", solution_2)
