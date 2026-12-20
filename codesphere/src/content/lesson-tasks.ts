import type { Problem } from "./types";

const starter = String.raw`#include <bits/stdc++.h>
using namespace std;

int main() {
    // Write your solution here

    return 0;
}
`;
const cpp = (code: string) => ({ lang: "cpp" as const, code });
type T = Omit<Problem, "slug" | "difficulty" | "starter"> & { lesson: string };

// One practice task per C++ Beginner lesson. Slug format: task-<course>-<lesson>.
const raw: T[] = [
  { lesson: "intro-to-programming", title: "Hello, CodeSphere", topic: "Introduction to programming",
    statement: "Print the text Hello, CodeSphere! on one line. There is no input.",
    inputFormat: "No input.", outputFormat: "The line: Hello, CodeSphere!",
    examples: [{ input: "", output: "Hello, CodeSphere!" }],
    hints: ["Use cout << followed by the text in double quotes.", "End the statement with a semicolon."],
    explanation: "cout sends text to the screen. The text must be copied exactly, including the comma, the capital letters and the exclamation mark.",
    solution: cpp(String.raw`#include <iostream>
using namespace std;
int main() {
    cout << "Hello, CodeSphere!" << endl;
    return 0;
}`) },
  { lesson: "variables-data-types", title: "Average of Three", topic: "Variables and data types",
    statement: "Read three integers and print their average with exactly 2 digits after the decimal point.",
    inputFormat: "One line with three integers a, b, c (|value| ≤ 10^6).", outputFormat: "The average, with 2 digits after the point.",
    examples: [{ input: "1 2 4", output: "2.33" }, { input: "5 5 5", output: "5.00" }],
    hints: ["If you divide an int by an int, C++ throws away the fraction. Divide by 3.0 instead.", "Add #include <iomanip> and print with fixed << setprecision(2)."],
    explanation: "Integer division cuts off decimals, so (a+b+c)/3 would give 2 for the first example. Making one operand a double keeps the fraction, and setprecision(2) with fixed prints exactly two decimals.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int a, b, c;
    cin >> a >> b >> c;
    cout << fixed << setprecision(2) << (a + b + c) / 3.0 << "\n";
}`) },
  { lesson: "input-output", title: "Reverse the Order", topic: "Input and output",
    statement: "Read three integers and print them in reverse order, separated by single spaces.",
    inputFormat: "Three integers on one line.", outputFormat: "The same three integers, last one first.",
    examples: [{ input: "1 2 3", output: "3 2 1" }],
    hints: ["Read into three variables first.", "Print c, then b, then a, with a space between them."],
    explanation: "cin reads values in the order they appear. Store them in a, b, c and print in the order c, b, a.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int a, b, c;
    cin >> a >> b >> c;
    cout << c << " " << b << " " << a << "\n";
}`) },
  { lesson: "if-else", title: "Leap Year", topic: "If / else",
    statement: "Given a year, print YES if it is a leap year and NO otherwise. A year is a leap year if it is divisible by 4, except years divisible by 100 that are not divisible by 400.",
    inputFormat: "One integer y (1 ≤ y ≤ 10^4).", outputFormat: "YES or NO.",
    examples: [{ input: "2024", output: "YES" }, { input: "1900", output: "NO" }, { input: "2000", output: "YES" }],
    hints: ["Combine conditions with && and ||.", "Leap if (y % 4 == 0 && y % 100 != 0) or y % 400 == 0."],
    explanation: "Check the divisibility rules with the remainder operator %. The 400 rule is the exception to the 100 rule, so 2000 is a leap year but 1900 is not.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int y;
    cin >> y;
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) cout << "YES\n";
    else cout << "NO\n";
}`) },
  { lesson: "loops", title: "Multiples of 3 or 5", topic: "Loops",
    statement: "Given n, find the sum of all numbers from 1 to n that are divisible by 3 or by 5.",
    inputFormat: "One integer n (1 ≤ n ≤ 10^6).", outputFormat: "One integer: the sum.",
    examples: [{ input: "10", output: "33", note: "3 + 5 + 6 + 9 + 10 = 33" }],
    hints: ["Use a for loop from 1 to n.", "The sum can exceed the range of int for large n. Use long long."],
    explanation: "Loop over every i from 1 to n and add it when i % 3 == 0 or i % 5 == 0. For n = 10^6 the answer is about 2.3·10^11, which needs long long.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 1; i <= n; i++)
        if (i % 3 == 0 || i % 5 == 0) sum += i;
    cout << sum << "\n";
}`) },
  { lesson: "arrays", title: "Position of the Maximum", topic: "Arrays",
    statement: "Given n integers, print the maximum value and the position (starting from 1) of its first occurrence.",
    inputFormat: "The first line has n (1 ≤ n ≤ 1000). The second line has n integers.", outputFormat: "Two integers separated by a space: the maximum and its position.",
    examples: [{ input: "5\n3 9 2 9 1", output: "9 2" }],
    hints: ["Keep the best value and its index while you loop.", "Update only when the new value is strictly greater, so the first occurrence stays."],
    explanation: "Start with the first element as the best. Walk through the array once and replace the best only on a strictly larger value. Add 1 to the index when printing because positions start from 1.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto &x : a) cin >> x;
    int best = 0;
    for (int i = 1; i < n; i++)
        if (a[i] > a[best]) best = i;
    cout << a[best] << " " << best + 1 << "\n";
}`) },
  { lesson: "strings", title: "Count Vowels", topic: "Strings",
    statement: "Given a string of lowercase English letters, count how many vowels (a, e, i, o, u) it contains.",
    inputFormat: "One string s (1 ≤ |s| ≤ 10^5).", outputFormat: "One integer.",
    examples: [{ input: "codesphere", output: "4" }],
    hints: ["A string can be looped over: for (char c : s).", "Test each letter against the five vowels."],
    explanation: "Loop over the characters and increase a counter whenever the character is one of a, e, i, o, u. This takes one pass through the string.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    cin >> s;
    int cnt = 0;
    for (char c : s)
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') cnt++;
    cout << cnt << "\n";
}`) },
  { lesson: "functions", title: "Greatest Common Divisor", topic: "Functions",
    statement: "Write a function gcd(a, b) and use it to print the greatest common divisor of two numbers.",
    inputFormat: "One line with two integers a and b (1 ≤ a, b ≤ 10^9).", outputFormat: "One integer: gcd(a, b).",
    examples: [{ input: "12 18", output: "6" }, { input: "17 5", output: "1" }],
    hints: ["Euclid's idea: gcd(a, b) equals gcd(b, a % b).", "Stop when b becomes 0. The answer is then a."],
    explanation: "Euclid's algorithm repeatedly replaces (a, b) with (b, a % b). The remainder shrinks quickly, so it runs in about log(min(a, b)) steps, even for numbers near 10^9.",
    solution: cpp(String.raw`#include <bits/stdc++.h>
using namespace std;
long long gcd2(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}
int main() {
    long long a, b;
    cin >> a >> b;
    cout << gcd2(a, b) << "\n";
}`) },
];

export const lessonTaskSlug = (course: string, lesson: string) => `task-${course}-${lesson}`;
export const lessonTasks: Problem[] = raw.map(({ lesson, ...p }) => ({
  ...p, slug: lessonTaskSlug("cpp-beginner", lesson), difficulty: "Easy" as const, starter,
}));
