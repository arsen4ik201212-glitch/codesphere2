import type { Metadata } from "next";
import { courses } from "@/content";
import { CourseCatalog } from "@/components/CourseCatalog";
import { getCurrentUser, getProgress } from "@/lib/data";
import { courseProgress, doneSet } from "@/lib/stats";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const user = await getCurrentUser();
  let progress: Record<string, number> | null = null;
  if (user) {
    const done = doneSet(await getProgress(user.id));
    progress = Object.fromEntries(courses.map((c) => [c.slug, courseProgress(c, done).percent]));
  }
  return (
    <div className="py-10">
      <h1 className="text-3xl font-bold">Courses</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">Pick a starting point. Each course is a sequence of short lessons with worked examples.</p>
      <CourseCatalog courses={courses} progress={progress} />
    </div>
  );
}
