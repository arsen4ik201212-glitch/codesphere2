import Link from "next/link";
import { BookOpen, Clock } from "lucide-react";
import type { Course } from "@/content";
import { Badge, ProgressBar } from "./ui";

export function CourseCard({ course, percent }: { course: Course; percent?: number }) {
  const minutes = course.lessons.reduce((n, l) => n + l.minutes, 0);
  const lang = course.language === "cpp" ? "C++" : course.language === "python" ? "Python" : "Mixed";
  return (
    <Link href={`/courses/${course.slug}`} className="card group flex flex-col p-5 transition-colors hover:border-violet/60">
      <div className="mb-3 flex items-center gap-2">
        <Badge tone={course.level}>{course.level}</Badge>
        <Badge>{lang}</Badge>
      </div>
      <h3 className="text-lg font-semibold group-hover:text-violet">{course.title}</h3>
      <p className="mt-1 flex-1 text-sm text-muted">{course.tagline}</p>
      <div className="mt-4 flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1"><BookOpen size={13} /> {course.lessons.length} lessons</span>
        <span className="flex items-center gap-1"><Clock size={13} /> ~{minutes} min</span>
      </div>
      {percent !== undefined && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-muted"><span>Progress</span><span>{percent}%</span></div>
          <ProgressBar percent={percent} label={`${course.title} progress`} />
        </div>
      )}
    </Link>
  );
}
