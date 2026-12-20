import { cppBeginner } from "./cpp-beginner";
import { cppIntermediate } from "./cpp-intermediate";
import { cppAdvanced } from "./cpp-advanced";
import { pythonBeginner } from "./python-beginner";
import { dataStructures } from "./data-structures";
import { algorithms } from "./algorithms";
import { competitive } from "./competitive";
import type { Course, Lesson } from "./types";

export * from "./types";
import { problems as baseProblems } from "./problems";
import { lessonTasks } from "./lesson-tasks";
export { lessonTaskSlug } from "./lesson-tasks";
export const problems = [...baseProblems, ...lessonTasks];

export const courses: Course[] = [
  cppBeginner,
  cppIntermediate,
  cppAdvanced,
  pythonBeginner,
  dataStructures,
  algorithms,
  competitive,
];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);

export function getLesson(courseSlug: string, lessonSlug: string) {
  const course = getCourse(courseSlug);
  if (!course) return null;
  const i = course.lessons.findIndex((l) => l.slug === lessonSlug);
  if (i === -1) return null;
  return {
    course,
    lesson: course.lessons[i] as Lesson,
    index: i,
    prev: course.lessons[i - 1] ?? null,
    next: course.lessons[i + 1] ?? null,
  };
}

export const lessonKey = (courseSlug: string, lessonSlug: string) => `${courseSlug}/${lessonSlug}`;
export const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);
