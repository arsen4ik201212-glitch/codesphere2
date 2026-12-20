import clsx from "clsx";
import type { Level } from "@/content";

export function ProgressBar({ percent, label }: { percent: number; label?: string }) {
  return (
    <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progress"}
      className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
      <div className="h-full rounded-full bg-gradient-to-r from-violet to-azure transition-all duration-500" style={{ width: `${percent}%` }} />
    </div>
  );
}

const levelColor: Record<string, string> = {
  Beginner: "text-ok bg-ok/10", Easy: "text-ok bg-ok/10",
  Intermediate: "text-warn bg-warn/10", Medium: "text-warn bg-warn/10",
  Advanced: "text-bad bg-bad/10", Hard: "text-bad bg-bad/10",
};

export function Badge({ children, tone }: { children: React.ReactNode; tone?: Level | "Easy" | "Medium" | "Hard" }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", tone ? levelColor[tone] : "bg-raised text-muted")}>
      {children}
    </span>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card p-8 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: React.ReactNode }) {
  const cls = tone === "error" ? "border-bad/40 bg-bad/10 text-bad" : tone === "success" ? "border-ok/40 bg-ok/10 text-ok" : "border-azure/40 bg-azure/10 text-ink";
  return <div role={tone === "error" ? "alert" : "status"} className={clsx("rounded-lg border px-3 py-2 text-sm", cls)}>{children}</div>;
}

export function Spinner() {
  return <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />;
}
