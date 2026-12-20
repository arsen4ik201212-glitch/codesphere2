"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lightbulb, Play, Save } from "lucide-react";
import type { Problem } from "@/content";
import { createClient } from "@/lib/supabase/client";
import { CodeBlock } from "./CodeBlock";
import { Inline } from "./Inline";
import { Badge, Notice, Spinner } from "./ui";

const Monaco = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <div className="flex h-[420px] items-center justify-center gap-2 text-muted"><Spinner /> Loading editor…</div>,
});

interface Props { problem: Problem; signedIn: boolean; initialCode: string | null; alreadySolved: boolean; canJudge?: boolean }

export function PracticeWorkspace({ problem, signedIn, initialCode, alreadySolved, canJudge }: Props) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode ?? problem.starter);
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [busy, setBusy] = useState<"" | "attempted" | "solved">("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  type Judge = { passed: number; total: number; tests: { n: number; ok: boolean; verdict: string; time?: string; error?: string; detail?: { input: string; expected: string; got: string } }[] };
  const [judge, setJudge] = useState<Judge | null>(null);
  const [running, setRunning] = useState(false);

  async function runTests() {
    setMsg(null); setJudge(null);
    if (code.trim().length === 0) { setMsg({ tone: "error", text: "Write some code first." }); return; }
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.push(`/login?next=/practice/${problem.slug}`); return; }
    setRunning(true);
    try {
      const res = await fetch("/api/judge", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ slug: problem.slug, code }) });
      const data = await res.json();
      if (!res.ok) { setMsg({ tone: "error", text: data.error ?? "Could not run the tests." }); return; }
      setJudge(data);
      if (data.passed === data.total) {
        await supabase.from("submissions").insert({ user_id: session.user.id, problem_slug: problem.slug, code, self_status: "solved" });
        await supabase.rpc("award_achievements");
        setMsg({ tone: "success", text: "All tests passed. Marked as solved." });
        router.refresh();
      }
    } catch { setMsg({ tone: "error", text: "Network error. Try again." }); }
    finally { setRunning(false); }
  }

  async function save(status: "attempted" | "solved") {
    setMsg(null);
    if (code.trim().length === 0) { setMsg({ tone: "error", text: "Write some code before saving." }); return; }
    setBusy(status);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(""); router.push(`/login?next=/practice/${problem.slug}`); return; }
    const { error } = await supabase.from("submissions").insert({ user_id: user.id, problem_slug: problem.slug, code, self_status: status });
    if (error) { setBusy(""); setMsg({ tone: "error", text: "Could not save your solution. Try again." }); return; }
    if (status === "solved") await supabase.rpc("award_achievements");
    setBusy("");
    setMsg({ tone: "success", text: status === "solved" ? "Saved and marked as solved." : "Solution saved." });
    router.refresh();
  }

  return (
    <div className="grid gap-6 py-8 lg:grid-cols-2">
      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={problem.difficulty}>{problem.difficulty}</Badge><Badge>{problem.topic}</Badge>
          {alreadySolved && <Badge>Solved</Badge>}
        </div>
        <h1 className="mt-3 text-2xl font-bold">{problem.title}</h1>
        <p className="mt-4 leading-7"><Inline text={problem.statement} /></p>

        <h2 className="mt-6 mb-1 text-sm font-semibold">Input</h2>
        <p className="text-sm text-muted">{problem.inputFormat}</p>
        <h2 className="mt-4 mb-1 text-sm font-semibold">Output</h2>
        <p className="text-sm text-muted">{problem.outputFormat}</p>

        <h2 className="mt-6 mb-2 text-sm font-semibold">Examples</h2>
        <div className="space-y-3">
          {problem.examples.map((ex, i) => (
            <div key={i} className="card p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div><p className="mb-1 text-xs text-muted">Input</p><pre className="whitespace-pre-wrap font-mono text-[13px]">{ex.input}</pre></div>
                <div><p className="mb-1 text-xs text-muted">Output</p><pre className="whitespace-pre-wrap font-mono text-[13px]">{ex.output}</pre></div>
              </div>
              {ex.note && <p className="mt-2 border-t border-line/30 pt-2 text-xs text-muted">{ex.note}</p>}
            </div>
          ))}
        </div>

        <h2 className="mt-6 mb-2 text-sm font-semibold">Hints</h2>
        <ol className="space-y-2">
          {problem.hints.slice(0, hintsShown).map((h, i) => (
            <li key={i} className="flex gap-2 rounded-lg border border-azure/30 bg-azure/10 p-3 text-sm"><Lightbulb size={16} className="mt-0.5 shrink-0 text-azure" />{h}</li>
          ))}
        </ol>
        {hintsShown < problem.hints.length && (
          <button className="btn-ghost mt-2" onClick={() => setHintsShown((n) => n + 1)}>
            <Lightbulb size={14} /> Show hint {hintsShown + 1} of {problem.hints.length}
          </button>
        )}

        <div className="mt-6">
          <button className="btn-ghost" onClick={() => setShowSolution((s) => !s)} aria-expanded={showSolution}>
            {showSolution ? <EyeOff size={14} /> : <Eye size={14} />} {showSolution ? "Hide" : "Show"} solution explanation
          </button>
          {showSolution && (
            <div className="mt-3">
              <p className="text-sm leading-6">{problem.explanation}</p>
              <CodeBlock code={problem.solution.code} lang={problem.solution.lang} title="Reference solution (C++)" />
            </div>
          )}
        </div>
      </section>

      <section className="min-w-0 lg:sticky lg:top-20 lg:h-fit">
        <div className="overflow-hidden rounded-xl border border-line/40">
          <div className="flex items-center justify-between border-b border-line/30 bg-surface px-3 py-2 text-xs text-muted">
            <span>solution.cpp</span>
            <button className="hover:text-ink" onClick={() => setCode(problem.starter)}>Reset</button>
          </div>
          <Monaco height="420px" language="cpp" theme="vs-dark" value={code} onChange={(v) => setCode(v ?? "")}
            options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, automaticLayout: true, tabSize: 4 }} />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {canJudge && <button className="btn-primary" disabled={running || Boolean(busy)} onClick={runTests}>{running ? <Spinner /> : <Play size={14} />} {running ? "Checking…" : "Run tests"}</button>}
          <button className="btn-ghost" disabled={Boolean(busy)} onClick={() => save("attempted")}>{busy === "attempted" ? <Spinner /> : <Save size={14} />} Save solution</button>
          <button className={canJudge ? "btn-ghost" : "btn-primary"} disabled={Boolean(busy)} onClick={() => save("solved")}>{busy === "solved" ? <Spinner /> : null} Save and mark solved</button>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">
          {canJudge ? "Run tests compiles your code and checks it against hidden tests. Only the first test shows details." : "This problem has no automatic tests. Check it on your own machine with the examples above, then mark it solved yourself."}
          {!signedIn && " Log in to save your work."}
        </p>
        {judge && (
          <div className="card mt-3 p-3 text-sm" aria-live="polite">
            <p className="font-semibold">{judge.passed} / {judge.total} tests passed</p>
            <ul className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-3">{judge.tests.map((t) => <li key={t.n} className={t.ok ? "text-emerald-400" : "text-red-400"}>Test {t.n}: {t.ok ? "OK" : t.verdict}</li>)}</ul>
            {judge.tests.filter((t) => t.error).slice(0, 1).map((t) => <pre key={t.n} className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs text-red-300">{t.error}</pre>)}
            {judge.tests[0]?.detail && <div className="mt-2 text-xs text-muted"><p>Test 1 input: <code>{judge.tests[0].detail.input.trim() || "(empty)"}</code></p><p>Expected: <code>{judge.tests[0].detail.expected.trim()}</code></p><p>Your output: <code>{judge.tests[0].detail.got.trim() || "(nothing)"}</code></p></div>}
          </div>
        )}
        {msg && <div className="mt-3"><Notice tone={msg.tone}>{msg.text}</Notice></div>}
      </section>
    </div>
  );
}
