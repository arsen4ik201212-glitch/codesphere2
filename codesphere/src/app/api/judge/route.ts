import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { judgeTests } from "@/server/judge-tests";

export const runtime = "nodejs";
export const maxDuration = 60;

const LANG_CPP = 54; // Judge0: C++ (GCC 9.2.0)
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function judgeHeaders(): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  const key = process.env.JUDGE0_API_KEY, host = process.env.JUDGE0_API_HOST;
  if (key && host) { h["X-RapidAPI-Key"] = key; h["X-RapidAPI-Host"] = host; }
  else if (key) h["X-Auth-Token"] = key;
  return h;
}

export async function POST(req: Request) {
  const base = process.env.JUDGE0_API_URL;
  if (!base) return NextResponse.json({ error: "Code checking is not configured on the server yet." }, { status: 503 });

  // Only signed-in users may run code (protects your Judge0 quota).
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Log in to run tests." }, { status: 401 });
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data: u } = await sb.auth.getUser(token);
  if (!u.user) return NextResponse.json({ error: "Your session expired. Log in again." }, { status: 401 });

  let body: { slug?: string; code?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const tests = body.slug ? judgeTests[body.slug] : undefined;
  if (!tests) return NextResponse.json({ error: "This problem has no automatic tests." }, { status: 404 });
  if (typeof body.code !== "string" || !body.code.trim() || body.code.length > 50000)
    return NextResponse.json({ error: "Code must be between 1 and 50000 characters." }, { status: 400 });

  try {
    const create = await fetch(`${base}/submissions/batch?base64_encoded=false`, {
      method: "POST", headers: judgeHeaders(),
      body: JSON.stringify({ submissions: tests.map((t) => ({
        language_id: LANG_CPP, source_code: body.code, stdin: t.input, expected_output: t.output,
        cpu_time_limit: 2, memory_limit: 128000 })) }),
    });
    if (!create.ok) return NextResponse.json({ error: "The checker is unavailable right now. Try again later." }, { status: 502 });
    const tokens = ((await create.json()) as { token: string }[]).map((x) => x.token).join(",");

    let results: any[] = [];
    for (let i = 0; i < 20; i++) {
      await sleep(1000);
      const r = await fetch(`${base}/submissions/batch?tokens=${tokens}&base64_encoded=false&fields=status,stdout,compile_output,stderr,time`, { headers: judgeHeaders() });
      if (!r.ok) return NextResponse.json({ error: "The checker is unavailable right now. Try again later." }, { status: 502 });
      results = (await r.json()).submissions;
      if (results.every((x) => x.status && x.status.id > 2)) break;
    }
    if (results.some((x) => !x.status || x.status.id <= 2))
      return NextResponse.json({ error: "The checker timed out. Try again." }, { status: 504 });

    const out = results.map((r, i) => ({
      n: i + 1, ok: r.status.id === 3, verdict: r.status.description as string, time: r.time,
      // Only the first (sample) test reveals details; the rest stay hidden.
      detail: i === 0 && r.status.id !== 3 ? { input: tests[0].input, expected: tests[0].output, got: r.stdout ?? "" } : undefined,
      error: r.status.id === 6 ? String(r.compile_output ?? "").slice(0, 1500) : r.status.id >= 7 ? String(r.stderr ?? "").slice(0, 600) : undefined,
    }));
    return NextResponse.json({ passed: out.filter((x) => x.ok).length, total: out.length, tests: out });
  } catch {
    return NextResponse.json({ error: "Something went wrong while checking your code." }, { status: 500 });
  }
}
