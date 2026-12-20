import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import { courses, getCourse } from "@/content";
import { Badge, ProgressBar } from "@/components/ui";
import { EnrollButton } from "@/components/EnrollButton";
import { getCurrentUser, getEnrollments, getProgress } from "@/lib/data";
import { courseProgress, doneSet, nextLesson } from "@/lib/stats";

export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return { title: getCourse(params.slug)?.title ?? "Course" };
}

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const course = getCourse(params.slug);
  if (!course) notFound();

  const user = await getCurrentUser();
  const done = user ? doneSet(await getProgress(user.id)) : new Set<string>();
  const enrolled = user ? (await getEnrollments(user.id)).includes(course.slug) : false;
  const p = courseProgress(course, done);
  const resume = nextLesson(course, done) ?? course.lessons[0];
  const minutes = course.lessons.reduce((n, l) => n + l.minutes, 0);

  return (
    <div className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
      <div>
        <div className="mb-3 flex gap-2"><Badge tone={course.level}>{course.level}</Badge><Badge>{course.lessons.length} lessons</Badge><Badge>~{minutes} min</Badge></div>
        <h1 className="text-3xl font-bold">{course.title}</h1>
        <p className="mt-3 max-w-2xl text-muted">{course.description}</p>

        <h2 className="mt-8 mb-3 text-lg font-semibold">What you will learn</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {course.outcomes.map((o) => <li key={o} className="card flex gap-2 p-3 text-sm"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-ok" />{o}</li>)}
        </ul>

        <h2 className="mt-8 mb-3 text-lg font-semibold">Lessons</h2>
        <ol className="space-y-2">
          {course.lessons.map((l, i) => {
            const isDone = done.has(`${course.slug}/${l.slug}`);
            return (
              <li key={l.slug}>
                <Link href={`/courses/${course.slug}/${l.slug}`} className="card flex items-center gap-3 p-3 transition-colors hover:border-violet/60">
                  {isDone ? <CheckCircle2 size={18} className="shrink-0 text-ok" aria-label="Completed" /> : <Circle size={18} className="shrink-0 text-muted" aria-label="Not completed" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{i + 1}. {l.title}</p>
                    <p className="truncate text-sm text-muted">{l.summary}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{l.minutes} min</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      <aside className="h-fit lg:sticky lg:top-20">
        <div className="card space-y-4 p-5">
          <div>
            <div className="mb-1 flex justify-between text-sm"><span>Your progress</span><span>{p.completed}/{p.total}</span></div>
            <ProgressBar percent={p.percent} label={`${course.title} progress`} />
            {!user && <p className="mt-2 text-xs text-muted">Log in to track your progress.</p>}
          </div>
          <EnrollButton courseSlug={course.slug} enrolled={enrolled} signedIn={Boolean(user)} firstLessonHref={`/courses/${course.slug}/${resume.slug}`} />
        </div>
      </aside>
    </div>
  );
}
