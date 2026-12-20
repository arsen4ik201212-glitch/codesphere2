import type { Course } from "./types";

export const algorithms: Course = {
  slug: "algorithms",
  title: "Algorithms",
  language: "python",
  level: "Intermediate",
  tagline: "Reusable problem-solving strategies, with the reasoning behind each.",
  description:
    "Study the core strategies behind efficient programs: brute force and its limits, divide and conquer, greedy choices, backtracking and an introduction to DP. Each lesson focuses on why the idea works.",
  outcomes: [
    "Recognise which strategy fits a problem",
    "Prove simple greedy solutions correct",
    "Write backtracking search with pruning",
    "Analyse the running time of your solution",
  ],
  lessons: [
    {
      slug: "brute-force",
      title: "Brute force and optimisation",
      summary: "Start with the obvious solution, then remove wasted work.",
      minutes: 10,
      blocks: [
        { t: "p", text: "Brute force tries every possibility. It is easy to get right, so it is the best way to start, and a great way to test a faster solution later." },
        { t: "p", text: "Problem: find the maximum sum of any contiguous part of an array." },
        { t: "code", lang: "python", code: `# O(n^2): try every start and end\ndef max_sub_slow(a):\n    best = a[0]\n    for i in range(len(a)):\n        s = 0\n        for j in range(i, len(a)):\n            s += a[j]\n            best = max(best, s)\n    return best\n\n# O(n): Kadane. Either extend the previous run or start fresh.\ndef max_sub_fast(a):\n    best = cur = a[0]\n    for x in a[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\n\nprint(max_sub_fast([-2, 1, -3, 4, -1, 2, 1, -5, 4]))` },
        { t: "io", input: "(no input)", output: "6   (4 + -1 + 2 + 1)" },
        { t: "tip", text: "Keep the slow solution. Compare both on random small inputs to catch bugs in the fast one." },
      ],
    },
    {
      slug: "divide-and-conquer",
      title: "Divide and conquer",
      summary: "Split, solve the halves, combine.",
      minutes: 12,
      blocks: [
        { t: "p", text: "Divide and conquer splits a problem into independent smaller parts, solves each recursively, and merges the results. Merge sort is the classic example and runs in O(n log n)." },
        { t: "code", lang: "python", code: `def merge_sort(a):\n    if len(a) <= 1:\n        return a\n    mid = len(a) // 2\n    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])\n    out, i, j = [], 0, 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            out.append(left[i]); i += 1\n        else:\n            out.append(right[j]); j += 1\n    return out + left[i:] + right[j:]\n\nprint(merge_sort([5, 2, 9, 1, 5, 6]))` },
        { t: "io", input: "(no input)", output: "[1, 2, 5, 5, 6, 9]" },
        { t: "p", text: "Why O(n log n): the list is halved log₂ n times, and merging all pieces at one level costs n in total." },
      ],
    },
    {
      slug: "greedy",
      title: "Greedy algorithms",
      summary: "Make the best local choice and never look back.",
      minutes: 12,
      blocks: [
        { t: "p", text: "A greedy algorithm builds a solution step by step, always taking the option that looks best right now. It is fast and simple, but only correct when a local best choice can be shown to be part of some global best solution." },
        { t: "h", text: "Activity selection" },
        { t: "p", text: "Given meetings with start and end times, attend as many non-overlapping meetings as possible. Pick the meeting that ends earliest, then repeat with the meetings that start after it." },
        { t: "code", lang: "python", code: `def max_meetings(meetings):\n    meetings.sort(key=lambda m: m[1])   # by end time\n    count, last_end = 0, -1\n    for start, end in meetings:\n        if start >= last_end:\n            count += 1\n            last_end = end\n    return count\n\nprint(max_meetings([(1, 4), (3, 5), (0, 6), (5, 7), (8, 9), (5, 9)]))` },
        { t: "io", input: "(no input)", output: "3" },
        { t: "tip", text: "Greedy fails for coin change with coins {1, 3, 4} and amount 6: greedy takes 4+1+1 (three coins) but 3+3 uses two. When greedy might fail, use DP." },
      ],
    },
    {
      slug: "backtracking",
      title: "Backtracking",
      summary: "Explore choices, undo them, and prune dead ends early.",
      minutes: 14,
      blocks: [
        { t: "p", text: "Backtracking builds a solution one choice at a time. When a partial solution cannot work, it undoes the last choice and tries another. Pruning those dead ends early is what keeps it fast enough." },
        { t: "code", lang: "python", title: "N-Queens: count placements", code: `def queens(n):\n    cols, d1, d2 = set(), set(), set()\n    def place(r):\n        if r == n:\n            return 1\n        total = 0\n        for c in range(n):\n            if c in cols or r - c in d1 or r + c in d2:\n                continue                      # prune: square is attacked\n            cols.add(c); d1.add(r - c); d2.add(r + c)\n            total += place(r + 1)\n            cols.remove(c); d1.remove(r - c); d2.remove(r + c)   # undo\n        return total\n    return place(0)\n\nprint(queens(6), queens(8))` },
        { t: "io", input: "(no input)", output: "4 92" },
        { t: "p", text: "Each row holds one queen, so we only choose a column. Sets of used columns and diagonals make the conflict check O(1)." },
      ],
    },
    {
      slug: "dp-intro",
      title: "From recursion to DP",
      summary: "Add memory to a slow recursive solution.",
      minutes: 12,
      blocks: [
        { t: "p", text: "Naive Fibonacci calls itself twice and recomputes the same values again and again, so it takes exponential time. Remembering results (memoisation) makes each value computed once." },
        { t: "code", lang: "python", code: `from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(80))   # 23416728348467685` },
        { t: "io", input: "(no input)", output: "23416728348467685" },
        { t: "p", text: "The same idea written bottom-up fills a table from small cases to large ones. It avoids recursion depth limits and is usually a little faster." },
        { t: "code", lang: "python", code: `def coin_change(coins, amount):\n    INF = float("inf")\n    dp = [0] + [INF] * amount          # dp[a] = fewest coins to make a\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a:\n                dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] != INF else -1\n\nprint(coin_change([1, 3, 4], 6))   # 2` },
      ],
    },
  ],
};
