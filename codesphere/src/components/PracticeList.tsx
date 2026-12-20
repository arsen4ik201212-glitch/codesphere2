"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import clsx from "clsx";
import type { Problem } from "@/content";
import { Badge, EmptyState } from "./ui";

type Item = Pick<Problem, "slug" | "title" | "difficulty" | "topic">;
const DIFFS = ["All", "Easy", "Medium", "Hard"] as const;

export function PracticeList({ problems, solved }: { problems: Item[]; solved: string[] }) {
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState<(typeof DIFFS)[number]>("All");
  const solvedSet = useMemo(() => new Set(solved), [solved]);

  const shown = problems.filter((p) =>
    (diff === "All" || p.difficulty === diff) && `${p.title} ${p.topic}`.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !pl-9" placeholder="Search by title or topic" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search problems" />
        </div>
        <div className="flex gap-2" role="group" aria-label="Filter by difficulty">
          {DIFFS.map((d) => (
            <button key={d} onClick={() => setDiff(d)} aria-pressed={diff === d}
              className={clsx("rounded-full border px-3 py-1 text-sm", diff === d ? "border-violet bg-violet/15" : "border-line/40 text-muted hover:text-ink")}>{d}</button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? <EmptyState title="No problems match your filters" /> : (
        <ul className="space-y-2">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/practice/${p.slug}`} className="card flex items-center gap-3 p-4 transition-colors hover:border-violet/60">
                {solvedSet.has(p.slug) ? <CheckCircle2 size={18} className="text-ok" aria-label="Solved" /> : <span className="h-[18px] w-[18px] rounded-full border border-line/60" aria-label="Not solved" />}
                <span className="flex-1 font-medium">{p.title}</span>
                <span className="hidden text-sm text-muted sm:block">{p.topic}</span>
                <Badge tone={p.difficulty}>{p.difficulty}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
