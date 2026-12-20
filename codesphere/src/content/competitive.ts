import type { Course } from "./types";

export const competitive: Course = {
  slug: "competitive-programming",
  title: "Competitive Programming",
  language: "cpp",
  level: "Advanced",
  tagline: "Read problems faster, write less code, and avoid the classic traps.",
  description:
    "Contest success is as much about process as knowledge. Learn a reliable template, how to estimate whether a solution will be fast enough, how to test it, and the mistakes that cost the most points.",
  outcomes: [
    "Set up a fast C++ template",
    "Estimate time limits from constraints",
    "Stress-test a solution against brute force",
    "Avoid overflow and off-by-one errors",
  ],
  lessons: [
    {
      slug: "contest-template",
      title: "A fast contest template",
      summary: "The small setup that every solution starts from.",
      minutes: 8,
      blocks: [
        { t: "code", lang: "cpp", code: `#include <bits/stdc++.h>\nusing namespace std;\ntypedef long long ll;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    int t = 1;\n    cin >> t;               // remove if there is a single test\n    while (t--) {\n        // solve one test case\n    }\n}` },
        { t: "p", text: "`bits/stdc++.h` includes the whole standard library (available with GCC). The two `ios` lines speed up input and output a lot. Use `\"\\n\"` instead of `endl`, because `endl` flushes the buffer every time and is slow when you print many lines." },
        { t: "tip", text: "Mixing `scanf`/`printf` with `cin`/`cout` after turning off syncing produces scrambled output. Pick one style per program." },
      ],
    },
    {
      slug: "constraints",
      title: "Reading constraints",
      summary: "Guess the intended complexity from the input limits.",
      minutes: 8,
      blocks: [
        { t: "p", text: "The limits tell you which algorithm the authors expect. Assume roughly 10^8 to 5·10^8 simple operations per second." },
        { t: "ul", items: [
          "n ≤ 10: O(n!) permutations or heavy brute force.",
          "n ≤ 20: O(2ⁿ · n), bitmask or subset search.",
          "n ≤ 500: O(n³), such as Floyd–Warshall.",
          "n ≤ 5,000: O(n²), a simple double loop or 2D DP.",
          "n ≤ 10^5 to 10^6: O(n log n) or O(n).",
          "n ≤ 10^18: O(log n) or O(1), a formula or binary search.",
        ] },
        { t: "p", text: "Also check the value limits. If values reach 10^9 and you sum 10^5 of them, the total is 10^14, so use `long long`." },
      ],
    },
    {
      slug: "stress-testing",
      title: "Stress testing",
      summary: "Find bugs by comparing your solution with a slow, obviously correct one.",
      minutes: 10,
      blocks: [
        { t: "p", text: "When a solution fails on a hidden test, you cannot see the input. Instead write three programs: your fast solution, a slow brute force you trust, and a generator of small random inputs. Run them in a loop until the outputs differ." },
        { t: "code", lang: "cpp", title: "stress.sh", code: `for i in $(seq 1 1000); do\n    ./gen $i > in.txt\n    ./fast < in.txt > out_fast.txt\n    ./brute < in.txt > out_brute.txt\n    if ! cmp -s out_fast.txt out_brute.txt; then\n        echo "Difference found on seed $i"\n        break\n    fi\ndone` },
        { t: "p", text: "The generator should make inputs tiny (n ≤ 6, values ≤ 10), so that when a difference appears you can trace it by hand." },
      ],
    },
    {
      slug: "common-mistakes",
      title: "Classic mistakes",
      summary: "The bugs that cost the most points, and how to avoid them.",
      minutes: 10,
      blocks: [
        { t: "ul", items: [
          "Overflow: `int a = 1e5; int b = a * a;` overflows. Write `1LL * a * a`.",
          "Uninitialised variables: global arrays start at 0, local ones contain garbage.",
          "Off-by-one: decide whether ranges are inclusive or half-open and stay consistent.",
          "Resetting state: with multiple test cases, clear arrays and vectors at the start of each test.",
          "Edge cases: n = 1, all equal values, empty answer, maximum values.",
          "Modulo: in `(a - b) % m` the result can be negative. Use `((a - b) % m + m) % m`.",
        ] },
        { t: "code", lang: "cpp", code: `const int MOD = 1'000'000'007;\nll mul(ll a, ll b) { return a % MOD * (b % MOD) % MOD; }\nll sub(ll a, ll b) { return ((a - b) % MOD + MOD) % MOD; }` },
        { t: "tip", text: "Before you submit, re-read the statement once more and test the sample plus one edge case you invented yourself." },
      ],
    },
  ],
};
