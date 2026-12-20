import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { problems } from "@/content";
import { PracticeWorkspace } from "@/components/PracticeWorkspace";
import { getCurrentUser } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { judgeTests } from "@/server/judge-tests";

export const dynamicParams = false;
export const generateStaticParams = () => problems.map((p) => ({ slug: p.slug }));
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  return { title: problems.find((p) => p.slug === params.slug)?.title ?? "Problem" };
}

export default async function ProblemPage({ params }: { params: { slug: string } }) {
  const problem = problems.find((p) => p.slug === params.slug);
  if (!problem) notFound();

  const user = await getCurrentUser();
  let initialCode: string | null = null;
  let alreadySolved = false;
  if (user) {
    const { data } = await createClient().from("submissions").select("code, self_status")
      .eq("user_id", user.id).eq("problem_slug", problem.slug).order("created_at", { ascending: false });
    initialCode = data?.[0]?.code ?? null;
    alreadySolved = (data ?? []).some((r) => r.self_status === "solved");
  }
  return <PracticeWorkspace problem={problem} signedIn={Boolean(user)} initialCode={initialCode} alreadySolved={alreadySolved} canJudge={problem.slug in judgeTests} />;
}
