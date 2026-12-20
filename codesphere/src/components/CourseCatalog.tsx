"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import clsx from "clsx";
import type { Course } from "@/content";
import { CourseCard } from "./CourseCard";
import { EmptyState } from "./ui";

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"] as const;
const LANGS = [["all", "All languages"], ["cpp", "C++"], ["python", "Python"]] as const;

export function CourseCatalog({ courses, progress }: { courses: Course[]; progress: Record<string, number> | null }) {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All");
  const [lang, setLang] = useState<string>("all");

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return courses.filter((c) => {
      if (level !== "All" && c.level !== level) return false;
      if (lang !== "all" && c.language !== lang) return false;
      if (!term) return true;
      const hay = `${c.title} ${c.description} ${c.lessons.map((l) => l.title).join(" ")}`.toLowerCase();
      return hay.includes(term);
    });
  }, [courses, q, level, lang]);

  const chip = (active: boolean) =>
    clsx("rounded-full border px-3 py-1 text-sm transition-colors", active ? "border-violet bg-violet/15 text-ink" : "border-line/40 text-muted hover:text-ink");

  return (
    <div>
      <div className="mb-6 space-y-3">
        <div className="relative max-w-md">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !pl-9" placeholder="Search courses and lesson topics" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search courses" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by level">
          {LEVELS.map((l) => <button key={l} onClick={() => setLevel(l)} className={chip(level === l)} aria-pressed={level === l}>{l}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by language">
          {LANGS.map(([v, l]) => <button key={v} onClick={() => setLang(v)} className={chip(lang === v)} aria-pressed={lang === v}>{l}</button>)}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No courses match">
          Try a different search term, or <button className="underline" onClick={() => { setQ(""); setLevel("All"); setLang("all"); }}>clear all filters</button>.
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => <CourseCard key={c.slug} course={c} percent={progress ? progress[c.slug] ?? 0 : undefined} />)}
        </div>
      )}
    </div>
  );
}
