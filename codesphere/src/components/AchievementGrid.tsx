import clsx from "clsx";
import type { AchievementRow, EarnedRow } from "@/lib/data";
import { AchievementIcon } from "./AchievementIcon";

export function AchievementGrid({ catalog, earned }: { catalog: AchievementRow[]; earned: EarnedRow[] }) {
  const got = new Map(earned.map((e) => [e.code, e.earned_at]));
  const sorted = [...catalog].sort((a, b) => Number(got.has(b.code)) - Number(got.has(a.code)));
  if (sorted.length === 0) return <p className="text-sm text-muted">Achievements are not set up yet. Run the schema SQL and seed (see README.md).</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {sorted.map((a) => {
        const date = got.get(a.code);
        return (
          <li key={a.code} className={clsx("card flex items-center gap-3 p-3", !date && "opacity-50")}>
            <span className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", date ? "bg-gradient-to-br from-violet to-azure text-white" : "bg-raised text-muted")}>
              <AchievementIcon name={a.icon} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{a.title}</p>
              <p className="text-xs text-muted">{date ? `Earned ${new Date(date).toLocaleDateString("en", { dateStyle: "medium" })}` : a.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
