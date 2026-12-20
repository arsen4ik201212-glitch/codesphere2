export type Level = "Beginner" | "Intermediate" | "Advanced";
export type Language = "cpp" | "python";

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "code"; lang: Language; code: string; title?: string }
  | { t: "io"; input: string; output: string }
  | { t: "steps"; title?: string; items: string[] }
  | { t: "tip"; text: string };

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  blocks: Block[];
}

export interface Course {
  slug: string;
  title: string;
  language: Language | "mixed";
  level: Level;
  tagline: string;
  description: string;
  outcomes: string[];
  lessons: Lesson[];
}

export interface Problem {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  examples: { input: string; output: string; note?: string }[];
  hints: string[];
  explanation: string;
  solution: { lang: Language; code: string };
  starter: string;
}
