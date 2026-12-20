"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Notice, Spinner } from "./ui";

interface Props { courseSlug: string; lessonSlug: string; initiallyDone: boolean; signedIn: boolean }

export function CompleteButton({ courseSlug, lessonSlug, initiallyDone, signedIn }: Props) {
  const router = useRouter();
  const [done, setDone] = useState(initiallyDone);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!signedIn) {
    return (
      <button className="btn-ghost" onClick={() => router.push(`/login?next=/courses/${courseSlug}/${lessonSlug}`)}>
        Log in to track progress
      </button>
    );
  }

  async function toggle() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); router.push("/login"); return; }

    const res = done
      ? await supabase.from("user_progress").delete().eq("user_id", user.id).eq("course_slug", courseSlug).eq("lesson_slug", lessonSlug)
      : await supabase.from("user_progress").upsert({ user_id: user.id, course_slug: courseSlug, lesson_slug: lessonSlug });

    if (res.error) {
      setError("Could not save your progress. Check your connection and try again.");
      setBusy(false);
      return;
    }
    if (!done) {
      // Auto-enroll, then check achievements. Both are best-effort: lesson progress is already saved.
      await supabase.from("course_enrollments").upsert({ user_id: user.id, course_slug: courseSlug });
      await supabase.rpc("award_achievements");
    }
    setDone(!done);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <button onClick={toggle} disabled={busy} className={done ? "btn-ghost !border-ok/50 !text-ok" : "btn-primary"} aria-pressed={done}>
        {busy ? <Spinner /> : <Check size={16} />}
        {done ? "Completed (undo)" : "Mark as completed"}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
