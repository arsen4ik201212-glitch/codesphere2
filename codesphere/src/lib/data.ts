import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ProgressRow } from "@/lib/stats";

export interface Profile { id: string; username: string; avatar_color: string; created_at: string }
export interface AchievementRow { code: string; title: string; description: string; icon: string }
export interface EarnedRow { code: string; earned_at: string }

export async function getCurrentUser() {
  if (!isSupabaseConfigured) return null;
  const { data } = await createClient().auth.getUser();
  return data.user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await createClient().from("profiles").select("*").eq("id", userId).maybeSingle();
  return data;
}

export async function getProgress(userId: string): Promise<ProgressRow[]> {
  const { data } = await createClient()
    .from("user_progress").select("course_slug, lesson_slug, completed_at")
    .eq("user_id", userId).order("completed_at", { ascending: false });
  return data ?? [];
}

export async function getEnrollments(userId: string): Promise<string[]> {
  const { data } = await createClient().from("course_enrollments").select("course_slug").eq("user_id", userId);
  return (data ?? []).map((r) => r.course_slug);
}

export async function getAchievementCatalog(): Promise<AchievementRow[]> {
  const { data } = await createClient().from("achievements").select("*");
  return data ?? [];
}

export async function getEarned(userId: string): Promise<EarnedRow[]> {
  const { data } = await createClient()
    .from("user_achievements").select("code, earned_at").eq("user_id", userId).order("earned_at", { ascending: false });
  return data ?? [];
}

export async function getSolvedProblems(userId: string): Promise<string[]> {
  const { data } = await createClient()
    .from("submissions").select("problem_slug").eq("user_id", userId).eq("self_status", "solved");
  return Array.from(new Set((data ?? []).map((r) => r.problem_slug)));
}
