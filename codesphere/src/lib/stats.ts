import { courses, type Course } from "@/content";

export interface ProgressRow { course_slug: string; lesson_slug: string; completed_at: string }

export const dayKey = (d: Date) => d.toISOString().slice(0, 10);

/** Consecutive days (ending today or yesterday) with at least one completed lesson. */
export function computeStreak(rows: ProgressRow[], now = new Date()): number {
  const days = new Set(rows.map((r) => dayKey(new Date(r.completed_at))));
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function courseProgress(course: Course, done: Set<string>) {
  const completed = course.lessons.filter((l) => done.has(`${course.slug}/${l.slug}`)).length;
  const total = course.lessons.length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

/** First lesson in the course the student has not finished yet. */
export function nextLesson(course: Course, done: Set<string>) {
  return course.lessons.find((l) => !done.has(`${course.slug}/${l.slug}`)) ?? null;
}

export function doneSet(rows: ProgressRow[]) {
  return new Set(rows.map((r) => `${r.course_slug}/${r.lesson_slug}`));
}

export function completedCourses(done: Set<string>) {
  return courses.filter((c) => courseProgress(c, done).percent === 100);
}

/** Last 7 days of completed-lesson counts, oldest first. */
export function weeklyActivity(rows: ProgressRow[], now = new Date()) {
  const out: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    const key = dayKey(d);
    out.push({
      label: d.toLocaleDateString("en", { weekday: "short", timeZone: "UTC" }),
      count: rows.filter((r) => dayKey(new Date(r.completed_at)) === key).length,
    });
  }
  return out;
}
