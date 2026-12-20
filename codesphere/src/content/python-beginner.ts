import type { Course } from "./types";

export const pythonBeginner: Course = {
  slug: "python-beginner",
  title: "Python Beginner",
  language: "python",
  level: "Beginner",
  tagline: "A friendly first language: readable code, fast results.",
  description:
    "Learn Python from the ground up. You will store data, make decisions, repeat actions, and use lists and functions to solve real problems with very little boilerplate.",
  outcomes: [
    "Write and run Python scripts",
    "Use lists, dictionaries and loops",
    "Define and call your own functions",
    "Read input and solve beginner problems",
  ],
  lessons: [
    {
      slug: "hello-python",
      title: "Hello, Python",
      summary: "Run your first script and meet variables.",
      minutes: 8,
      blocks: [
        { t: "p", text: "Python is interpreted: you write code and run it directly, with no separate compile step. Its syntax is close to plain English, which makes it a popular first language." },
        { t: "code", lang: "python", code: `name = "Aisha"\nage = 17\nprint("Hello,", name)\nprint("Next year you will be", age + 1)` },
        { t: "io", input: "(no input)", output: "Hello, Aisha\nNext year you will be 18" },
        { t: "p", text: "You do not declare types. Python works out that `age` is an integer from the value you assign. Python uses indentation, not braces, to mark blocks of code, so spacing matters." },
        { t: "tip", text: "Run a script with `python3 hello.py`. Use `type(x)` to see what kind of value a variable holds." },
      ],
    },
    {
      slug: "input-and-numbers",
      title: "Input and numbers",
      summary: "Read values from the user and do arithmetic.",
      minutes: 9,
      blocks: [
        { t: "p", text: "`input()` always returns text. Convert it with `int()` or `float()` before doing maths." },
        { t: "code", lang: "python", code: `a = int(input())\nb = int(input())\nprint(a + b)\nprint(a // b)   # whole-number division\nprint(a % b)    # remainder\nprint(a / b)    # true division, always a float\nprint(a ** b)   # power` },
        { t: "io", input: "7\n2", output: "9\n3\n1\n3.5\n49" },
        { t: "p", text: "To read several numbers on one line: `x, y = map(int, input().split())`. Python integers never overflow; they grow as large as memory allows." },
      ],
    },
    {
      slug: "conditions-loops",
      title: "Conditions and loops",
      summary: "Decide with if, repeat with for and while.",
      minutes: 12,
      blocks: [
        { t: "code", lang: "python", code: `n = int(input())\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")\n\ntotal = 0\nfor i in range(1, n + 1):   # 1, 2, ..., n\n    total += i\nprint(total)` },
        { t: "io", input: "4", output: "even\n10" },
        { t: "p", text: "`range(a, b)` produces a to b-1. `range(5)` is 0 to 4. A `while` loop repeats as long as its condition is true:" },
        { t: "code", lang: "python", code: `x = 27\nsteps = 0\nwhile x != 1:\n    x = x // 2 if x % 2 == 0 else 3 * x + 1\n    steps += 1\nprint(steps)   # 111` },
        { t: "tip", text: "Combine conditions with `and`, `or`, `not`. Python also allows chained comparisons such as `0 < x < 10`." },
      ],
    },
    {
      slug: "lists",
      title: "Lists",
      summary: "Ordered collections you can grow, slice and loop over.",
      minutes: 12,
      blocks: [
        { t: "code", lang: "python", code: `nums = [4, 8, 15]\nnums.append(16)\nprint(len(nums), nums[0], nums[-1])   # 4 4 16\nprint(nums[1:3])                      # [8, 15]\nprint(sum(nums), max(nums))           # 43 16\n\nfor x in nums:\n    print(x * 2, end=" ")` },
        { t: "io", input: "(no input)", output: "4 4 16\n[8, 15]\n43 16\n8 16 30 32" },
        { t: "p", text: "Negative indexes count from the end: `nums[-1]` is the last item. A list comprehension builds a new list in one line:" },
        { t: "code", lang: "python", code: `squares = [x * x for x in range(1, 6)]   # [1, 4, 9, 16, 25]\nevens = [x for x in squares if x % 2 == 0]   # [4, 16]` },
        { t: "p", text: "`sorted(nums)` returns a new sorted list, while `nums.sort()` sorts in place." },
      ],
    },
    {
      slug: "dictionaries",
      title: "Dictionaries",
      summary: "Look up values by key.",
      minutes: 10,
      blocks: [
        { t: "p", text: "A dictionary maps keys to values and finds them in about constant time." },
        { t: "code", lang: "python", code: `words = "red blue red green blue red".split()\ncount = {}\nfor w in words:\n    count[w] = count.get(w, 0) + 1\nprint(count)\n\nfor word, c in sorted(count.items()):\n    print(word, c)` },
        { t: "io", input: "(no input)", output: "{'red': 3, 'blue': 2, 'green': 1}\nblue 2\ngreen 1\nred 3" },
        { t: "tip", text: "`d.get(key, default)` avoids a `KeyError` for missing keys. Use `key in d` to test whether a key exists." },
      ],
    },
    {
      slug: "functions",
      title: "Functions",
      summary: "Package logic you want to reuse.",
      minutes: 10,
      blocks: [
        { t: "code", lang: "python", code: `def is_prime(n):\n    if n < 2:\n        return False\n    d = 2\n    while d * d <= n:\n        if n % d == 0:\n            return False\n        d += 1\n    return True\n\nprint([n for n in range(20) if is_prime(n)])` },
        { t: "io", input: "(no input)", output: "[2, 3, 5, 7, 11, 13, 17, 19]" },
        { t: "p", text: "Parameters can have default values: `def greet(name, greeting=\"Hello\")`. A function without a `return` gives back `None`. Add a short comment or docstring that says what the function does." },
      ],
    },
  ],
};
