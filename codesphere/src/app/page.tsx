import Link from "next/link";
import { ArrowRight, BarChart3, BookOpenCheck, Code2, Flame, Layers, Trophy } from "lucide-react";
import { courses, problems, totalLessons } from "@/content";
import { testimonials } from "@/content/testimonials";
import { CourseCard } from "@/components/CourseCard";

const stats = [
  { value: courses.length, label: "courses" },
  { value: totalLessons, label: "lessons with worked examples" },
  { value: problems.length, label: "practice problems" },
  { value: 2, label: "languages: C++ and Python" },
];

const features = [
  { icon: Layers, title: "A clear path", text: "Courses build on each other, from variables to dynamic programming and shortest paths." },
  { icon: Code2, title: "Examples you can read", text: "Every lesson pairs theory with highlighted code, sample input and expected output." },
  { icon: BookOpenCheck, title: "Practice with hints", text: "Problems come with graded hints and a full explanation, so you learn even when you get stuck." },
  { icon: BarChart3, title: "Progress you can see", text: "Mark lessons complete and watch your course progress and weekly activity grow." },
  { icon: Flame, title: "Daily streaks", text: "Learn a little every day. Your streak counts each day you complete a lesson." },
  { icon: Trophy, title: "Achievements", text: "Earn badges for lessons completed, problems solved and streaks kept." },
];

const heroCode = `vector<int> pre(n + 1, 0);
for (int i = 0; i < n; i++)
    pre[i + 1] = pre[i] + a[i];

// sum of a[l..r] in O(1)
cout << pre[r + 1] - pre[l];`;

export default function Home() {
  const popular = [courses[0], courses[3], courses[6]];
  return (
    <>
      <section className="grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">Master Programming. Build Your Future.</h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            Learn C++ and Python step by step, then sharpen your skills with algorithms, data structures and competitive programming problems.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/courses/cpp-beginner/intro-to-programming" className="btn-primary !px-5 !py-2.5 text-base">Start Learning <ArrowRight size={16} /></Link>
            <Link href="/courses" className="btn-ghost !px-5 !py-2.5 text-base">Explore Courses</Link>
          </div>
          <p className="mt-3 text-sm text-muted">No account needed to read lessons. Sign up to save progress.</p>
        </div>
        <div className="card overflow-hidden shadow-glow">
          <div className="flex items-center gap-1.5 border-b border-line/30 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-bad/70" /><span className="h-2.5 w-2.5 rounded-full bg-warn/70" /><span className="h-2.5 w-2.5 rounded-full bg-ok/70" />
            <span className="ml-3 text-xs text-muted">prefix_sums.cpp</span>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 text-ink/90">{heroCode}</pre>
          <div className="border-t border-line/30 px-5 py-3 text-xs text-muted">From the lesson <Link className="text-violet hover:underline" href="/courses/cpp-intermediate/prefix-sums">Prefix sums</Link></div>
        </div>
      </section>

      <section aria-label="Platform statistics" className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="mt-20">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Popular courses</h2>
          <Link href="/courses" className="text-sm text-violet hover:underline">View all</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">{popular.map((c) => <CourseCard key={c.slug} course={c} />)}</div>
      </section>

      <section className="mt-20">
        <h2 className="mb-6 text-2xl font-semibold">Everything you need to learn properly</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-5">
              <Icon size={20} className="text-violet" />
              <h3 className="mt-3 font-medium">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <h2 className="mb-1 text-2xl font-semibold">What students say</h2>
        <p className="mb-6 text-xs text-muted">Sample text for layout. Replace with real feedback in src/content/testimonials.ts before launch.</p>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.quote} className="card p-5">
              <blockquote className="text-sm leading-6">{t.quote}</blockquote>
              <figcaption className="mt-3 text-xs text-muted">{t.who}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="card mt-20 flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold">Write your first program today</h2>
          <p className="mt-1 text-sm text-muted">Create a free account to save progress, keep a streak and earn achievements.</p>
        </div>
        <Link href="/register" className="btn-primary">Create free account</Link>
      </section>
    </>
  );
}
