import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { courses, getLesson, problems, lessonTaskSlug } from "@/content";
import { LessonContent } from "@/components/LessonContent";
import { CompleteButton } from "@/components/CompleteButton";
import { ProgressBar } from "@/components/ui";
import { getCurrentUser, getProgress } from "@/lib/data";
import { courseProgress, doneSet } from "@/lib/stats";

export const dynamicParams = false;
export const generateStaticParams = () => courses.flatMap((c) => c.lessons.map((l) => ({ slug: c.slug, lesson: l.slug })));
export function generateMetadata({ params }: { params: { slug: string; lesson: string } }): Metadata {
  const found = getLesson(params.slug, params.lesson);
  return { title: found ? `${found.lesson.title} · ${found.course.title}` : "Lesson" };
}

export default async function LessonPage({ params }: { params: { slug: string; lesson: string } }) {
  const found = getLesson(params.slug, params.lesson);
  if (!found) notFound();
  const { course, lesson, index, prev, next } = found;
  const task = problems.find((x) => x.slug === lessonTaskSlug(course.slug, lesson.slug));

  const user = await getCurrentUser();
  const done = user ? doneSet(await getProgress(user.id)) : new Set<string>();
  const p = courseProgress(course, done);
  const href = (s: string) => `/courses/${course.slug}/${s}`;

  return (
    <div className="grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:h-fit">
        <Link href={`/courses/${course.slug}`} className="text-sm text-violet hover:underline">← {course.title}</Link>
        <div className="mt-3"><ProgressBar percent={p.percent} label="Course progress" /><p className="mt-1 text-xs text-muted">{p.completed} of {p.total} lessons done</p></div>
        <ol className="mt-4 hidden space-y-1 lg:block">
          {course.lessons.map((l, i) => (
            <li key={l.slug}>
              <Link href={href(l.slug)} aria-current={i === index ? "page" : undefined}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${i === index ? "bg-raised font-medium" : "text-muted hover:text-ink"}`}>
                <span className={`h-2 w-2 shrink-0 rounded-full ${done.has(`${course.slug}/${l.slug}`) ? "bg-ok" : "bg-line"}`} />
                {l.title}
              </Link>
            </li>
          ))}
        </ol>
      </aside>

      <article className="min-w-0 max-w-3xl">
        <p className="text-sm text-muted">Lesson {index + 1} of {course.lessons.length}</p>
        <h1 className="mt-1 text-3xl font-bold">{lesson.title}</h1>
        <p className="mt-2 flex items-center gap-1 text-sm text-muted"><Clock size={14} /> {lesson.minutes} min read</p>
        <div className="mt-6"><LessonContent blocks={lesson.blocks} /></div>

        {task && (
          <div className="card mt-10 p-5">
            <h2 className="font-semibold">Practice task: {task.title}</h2>
            <p className="mt-1 text-sm text-muted">Solve it in the editor, then come back and mark the lesson as completed.</p>
            <Link href={`/practice/${task.slug}`} className="btn-primary mt-4 inline-flex">Open task</Link>
          </div>
        )}

        <div className="mt-10 border-t border-line/30 pt-6">
          <CompleteButton courseSlug={course.slug} lessonSlug={lesson.slug} initiallyDone={done.has(`${course.slug}/${lesson.slug}`)} signedIn={Boolean(user)} />
          <div className="mt-6 flex justify-between gap-3">
            {prev ? <Link href={href(prev.slug)} className="btn-ghost"><ChevronLeft size={16} /> {prev.title}</Link> : <span />}
            {next ? <Link href={href(next.slug)} className="btn-primary">{next.title} <ChevronRight size={16} /></Link>
                  : <Link href={`/courses/${course.slug}`} className="btn-primary">Back to course</Link>}
          </div>
        </div>
      </article>
    </div>
  );
}
