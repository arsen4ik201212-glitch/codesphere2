import type { Course } from "./types";

export const dataStructures: Course = {
  slug: "data-structures",
  title: "Data Structures",
  language: "python",
  level: "Intermediate",
  tagline: "Choose the right container and make your programs fast.",
  description:
    "Every data structure is a trade-off between speed of different operations. Learn how stacks, queues, hash tables, heaps and linked lists work and when each one is the right tool.",
  outcomes: [
    "Explain time complexity of common operations",
    "Implement stacks, queues and linked lists",
    "Use hash tables and heaps effectively",
    "Match a problem to the right structure",
  ],
  lessons: [
    {
      slug: "complexity",
      title: "Time complexity",
      summary: "Measure how an algorithm's cost grows with input size.",
      minutes: 10,
      blocks: [
        { t: "p", text: "Big-O notation describes how the number of steps grows as the input size n grows, ignoring constants. It lets you compare solutions without running them." },
        { t: "ul", items: [
          "O(1): constant, such as reading `a[i]`.",
          "O(log n): halving each step, such as binary search.",
          "O(n): one pass over the data.",
          "O(n log n): efficient sorting.",
          "O(n²): a loop inside a loop, which is slow beyond about 10^4 items.",
        ] },
        { t: "p", text: "Rule of thumb for contests: a computer does about 10^8 simple operations per second. If n = 10^5, an O(n²) solution needs 10^10 operations and will be too slow, while O(n log n) needs about 1.7 million." },
        { t: "code", lang: "python", code: `# O(n^2): compare every pair\ndef has_duplicate_slow(a):\n    for i in range(len(a)):\n        for j in range(i + 1, len(a)):\n            if a[i] == a[j]:\n                return True\n    return False\n\n# O(n): remember what we have seen\ndef has_duplicate_fast(a):\n    seen = set()\n    for x in a:\n        if x in seen:\n            return True\n        seen.add(x)\n    return False` },
      ],
    },
    {
      slug: "stacks-queues",
      title: "Stacks and queues",
      summary: "Last-in-first-out and first-in-first-out containers.",
      minutes: 12,
      blocks: [
        { t: "p", text: "A stack removes the most recently added item (like a pile of plates). A queue removes the oldest item (like a line at a shop). Both support adding and removing in O(1)." },
        { t: "code", lang: "python", title: "Balanced brackets with a stack", code: `def balanced(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in s:\n        if ch in "([{":\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return not stack\n\nprint(balanced("{[()]}"), balanced("([)]"))` },
        { t: "io", input: "(no input)", output: "True False" },
        { t: "p", text: "In Python a list works as a stack (`append`, `pop`). For a queue use `collections.deque`, because `list.pop(0)` is O(n)." },
        { t: "code", lang: "python", code: `from collections import deque\nq = deque([1, 2, 3])\nq.append(4)\nprint(q.popleft())   # 1` },
      ],
    },
    {
      slug: "hash-tables",
      title: "Hash tables",
      summary: "How dictionaries and sets achieve O(1) lookups.",
      minutes: 12,
      blocks: [
        { t: "p", text: "A hash table runs each key through a hash function that produces a number, then uses that number as a position in an array. Lookups jump straight to the right slot instead of searching." },
        { t: "p", text: "Two different keys can land in the same slot. This is a collision. Python resolves collisions internally, so on average insert, lookup and delete are O(1)." },
        { t: "code", lang: "python", title: "Two-sum in O(n)", code: `def two_sum(a, target):\n    index = {}                       # value -> position\n    for i, x in enumerate(a):\n        if target - x in index:\n            return index[target - x], i\n        index[x] = i\n    return None\n\nprint(two_sum([2, 7, 11, 15], 9))` },
        { t: "io", input: "(no input)", output: "(0, 1)" },
        { t: "tip", text: "Only immutable values can be dictionary keys. Use a tuple `(x, y)` as a key, not a list." },
      ],
    },
    {
      slug: "heaps",
      title: "Heaps and priority queues",
      summary: "Always get the smallest (or largest) item fast.",
      minutes: 12,
      blocks: [
        { t: "p", text: "A heap is a structure where the smallest element is always at the top. Adding an item and removing the minimum both take O(log n), and peeking at the minimum is O(1)." },
        { t: "code", lang: "python", code: `import heapq\nh = []\nfor x in [5, 1, 8, 3]:\n    heapq.heappush(h, x)\nprint(heapq.heappop(h))   # 1\nprint(heapq.heappop(h))   # 3\nprint(h[0])               # 5, the new minimum` },
        { t: "io", input: "(no input)", output: "1\n3\n5" },
        { t: "p", text: "`heapq` is a min-heap. For a max-heap, push negated values. A classic use is finding the k largest items of a stream: keep a min-heap of size k and drop the smallest whenever it grows beyond k." },
      ],
    },
    {
      slug: "linked-lists",
      title: "Linked lists",
      summary: "Nodes that point to the next node.",
      minutes: 12,
      blocks: [
        { t: "p", text: "A linked list stores each item in a node together with a reference to the next node. Inserting after a known node is O(1), but reaching the k-th item requires walking k steps." },
        { t: "code", lang: "python", code: `class Node:\n    def __init__(self, val, nxt=None):\n        self.val = val\n        self.next = nxt\n\ndef reverse(head):\n    prev = None\n    while head:\n        head.next, prev, head = prev, head, head.next\n    return prev\n\nhead = Node(1, Node(2, Node(3)))\nhead = reverse(head)\nwhile head:\n    print(head.val, end=" ")\n    head = head.next` },
        { t: "io", input: "(no input)", output: "3 2 1" },
        { t: "tip", text: "Arrays win for random access and cache speed. Linked lists win only when you frequently insert or remove in the middle and already hold a pointer to that place." },
      ],
    },
  ],
};
