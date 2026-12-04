# https://adventofcode.com/2025/day/2


from pathlib import Path


p = Path(__file__).with_name("input.txt")
with p.open("r") as f:
    lines = f.readlines()

ranges = []
for line in lines:
    pairs = line.split(",")
    for pair in pairs:
        start, end = pair.split("-")
        ranges.append((int(start), int(end)))

solution_1 = 0
solution_2 = 0


def is_invalid(number):
    str_num = str(number)
    if len(str_num) % 2 != 0:
        return False
    half = len(str_num) // 2
    left = str_num[:half]
    right = str_num[half:]
    return left == right


def is_invalid_2(number):
    str_num = str(number)

    for i in range(1, len(str_num) // 2 + 1):
        if len(str_num) % i != 0:
            continue

        pattern = str_num[:i]
        if pattern * (len(str_num) // i) == str_num:
            return True

    return False


for left, right in ranges:
    for i in range(left, right + 1):
        if is_invalid(i):
            solution_1 += i
        if is_invalid_2(i):
            solution_2 += i


print("Solution 1 - ", solution_1)
print("Solution 2 - ", solution_2)
