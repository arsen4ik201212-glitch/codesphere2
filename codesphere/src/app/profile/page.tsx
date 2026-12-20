import type { Metadata } from "next";
import Link from "next/link";
import { courses, totalLessons } from "@/content";
import { getAchievementCatalog, getEarned, getEnrollments, getProfile, getProgress, getSolvedProblems, requireUser } from "@/lib/data";
import { completedCourses, computeStreak, doneSet, weeklyActivity } from "@/lib/stats";
import { Avatar } from "@/components/Avatar";
import { AchievementGrid } from "@/components/AchievementGrid";
import { StatCard } from "@/components/StatCard";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, rows, enrolled, catalog, earned, solved] = await Promise.all([
    getProfile(user.id), getProgress(user.id), getEnrollments(user.id), getAchievementCatalog(), getEarned(user.id), getSolvedProblems(user.id),
  ]);
  const done = doneSet(rows);
  const finished = completedCourses(done);
  const name = profile?.username ?? user.email?.split("@")[0] ?? "student";
  const thisWeek = weeklyActivity(rows).reduce((n, d) => n + d.count, 0);
  const minutes = courses.flatMap((c) => c.lessons.filter((l) => done.has(`${c.slug}/${l.slug}`))).reduce((n, l) => n + l.minutes, 0);

  return (
    <div className="space-y-10 py-10">
      <div className="flex items-center gap-4">
        <Avatar name={name} color={profile?.avatar_color ?? "#8b5cf6"} size={72} />
        <div>
          <h1 className="text-2xl font-bold">{name}</h1>
          <p className="text-sm text-muted">{user.email} · Member since {new Date(profile?.created_at ?? user.created_at).toLocaleDateString("en", { month: "long", year: "numeric" })}</p>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Learning statistics">
        <StatCard label="Lessons completed" value={done.size} hint={`of ${totalLessons}`} />
        <StatCard label="Courses completed" value={finished.length} hint={`${enrolled.length} enrolled`} />
        <StatCard label="Problems solved" value={solved.length} />
        <StatCard label="Current streak" value={`${computeStreak(rows)} days`} />
        <StatCard label="This week" value={thisWeek} hint="lessons completed" />
        <StatCard label="Study time" value={`${minutes} min`} hint="estimated from lessons" />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Completed courses</h2>
        {finished.length === 0 ? <p className="text-sm text-muted">None yet. <Link href="/courses" className="text-violet underline">Pick a course</Link> and finish every lesson to list it here.</p> : (
          <ul className="flex flex-wrap gap-2">{finished.map((c) => <li key={c.slug}><Link href={`/courses/${c.slug}`} className="card inline-block px-3 py-2 text-sm hover:border-violet/60">{c.title}</Link></li>)}</ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Achievements ({earned.length}/{catalog.length})</h2>
        <AchievementGrid catalog={catalog} earned={earned} />
      </section>
    </div>
  );
}
