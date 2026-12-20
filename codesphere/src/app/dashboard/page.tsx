import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { courses, totalLessons } from "@/content";
import { getAchievementCatalog, getEarned, getEnrollments, getProfile, getProgress, getSolvedProblems, requireUser } from "@/lib/data";
import { computeStreak, courseProgress, doneSet, nextLesson, weeklyActivity } from "@/lib/stats";
import { CourseCard } from "@/components/CourseCard";
import { AchievementGrid } from "@/components/AchievementGrid";
import { StatCard } from "@/components/StatCard";
import { EmptyState, ProgressBar } from "@/components/ui";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requireUser();
  const [profile, rows, enrolled, catalog, earned, solved] = await Promise.all([
    getProfile(user.id), getProgress(user.id), getEnrollments(user.id), getAchievementCatalog(), getEarned(user.id), getSolvedProblems(user.id),
  ]);

  const done = doneSet(rows);
  const streak = computeStreak(rows);
  const week = weeklyActivity(rows);
  const maxDay = Math.max(1, ...week.map((d) => d.count));

  const myCourses = courses.filter((c) => enrolled.includes(c.slug) || courseProgress(c, done).completed > 0);
  const overall = Math.round((done.size / totalLessons) * 100);

  // Recommendations: the next unfinished lesson in each active course, else the start of beginner courses.
  const active = myCourses.filter((c) => courseProgress(c, done).percent < 100);
  const recs = (active.length ? active : courses.filter((c) => c.level === "Beginner"))
    .map((c) => ({ course: c, lesson: nextLesson(c, done) })).filter((r) => r.lesson).slice(0, 3);

  return (
    <div className="space-y-10 py-10">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {profile?.username ?? "student"}</h1>
        <p className="mt-1 text-muted">{done.size === 0 ? "Start your first lesson to begin your streak." : `You have completed ${done.size} of ${totalLessons} lessons.`}</p>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Summary">
        <StatCard label="Day streak" value={<span className="flex items-center gap-1.5"><Flame size={20} className={streak ? "text-warn" : "text-muted"} />{streak}</span>} hint={streak ? "Keep it going today" : "Complete a lesson to start"} />
        <StatCard label="Lessons completed" value={done.size} hint={`of ${totalLessons}`} />
        <StatCard label="Problems solved" value={solved.length} />
        <div className="card p-4"><p className="text-sm text-muted">Overall progress</p><p className="mt-1 text-2xl font-bold">{overall}%</p><div className="mt-2"><ProgressBar percent={overall} label="Overall progress" /></div></div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Your courses</h2>
        {myCourses.length === 0 ? (
          <EmptyState title="You are not enrolled in any course yet"><Link href="/courses" className="text-violet underline">Browse courses</Link> and enroll to see them here.</EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{myCourses.map((c) => <CourseCard key={c.slug} course={c} percent={courseProgress(c, done).percent} />)}</div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-xl font-semibold">Recommended next</h2>
          <ul className="space-y-2">
            {recs.map(({ course, lesson }) => (
              <li key={course.slug}>
                <Link href={`/courses/${course.slug}/${lesson!.slug}`} className="card flex items-center gap-3 p-4 transition-colors hover:border-violet/60">
                  <div className="min-w-0 flex-1"><p className="text-xs text-muted">{course.title}</p><p className="font-medium">{lesson!.title}</p></div>
                  <ArrowRight size={16} className="text-muted" />
                </Link>
              </li>
            ))}
            {recs.length === 0 && <EmptyState title="You have finished every lesson. Try the practice problems." />}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold">Last 7 days</h2>
          <div className="card p-4">
            <div className="flex h-28 items-end gap-2">
              {week.map((d, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t bg-gradient-to-t from-violet to-azure" style={{ height: `${(d.count / maxDay) * 100}%`, minHeight: d.count ? 4 : 0 }} title={`${d.count} lessons`} /></div>
                  <span className="text-[11px] text-muted">{d.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Lessons completed per day (UTC)</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-xl font-semibold">Recently completed</h2>
          {rows.length === 0 ? <EmptyState title="No completed lessons yet" /> : (
            <ul className="space-y-2">
              {rows.slice(0, 5).map((r) => {
                const c = courses.find((x) => x.slug === r.course_slug);
                const l = c?.lessons.find((x) => x.slug === r.lesson_slug);
                if (!c || !l) return null;
                return (
                  <li key={`${r.course_slug}/${r.lesson_slug}`}>
                    <Link href={`/courses/${c.slug}/${l.slug}`} className="card flex items-center justify-between gap-3 p-3 text-sm hover:border-violet/60">
                      <span><span className="font-medium">{l.title}</span> <span className="text-muted">· {c.title}</span></span>
                      <span className="shrink-0 text-xs text-muted">{new Date(r.completed_at).toLocaleDateString("en", { month: "short", day: "numeric" })}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-semibold">Achievements</h2><Link href="/profile" className="text-sm text-violet hover:underline">See all</Link></div>
          <AchievementGrid catalog={catalog.filter((a) => earned.some((e) => e.code === a.code)).slice(0, 4)} earned={earned} />
          {earned.length === 0 && <EmptyState title="No achievements yet">Complete a lesson or enroll in a course to earn your first.</EmptyState>}
        </div>
      </section>
    </div>
  );
}
