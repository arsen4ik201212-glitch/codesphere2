"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Notice, Spinner } from "./ui";

interface Props { courseSlug: string; enrolled: boolean; signedIn: boolean; firstLessonHref: string }

export function EnrollButton({ courseSlug, enrolled, signedIn, firstLessonHref }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function enroll() {
    if (!signedIn) { router.push(`/login?next=/courses/${courseSlug}`); return; }
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); router.push("/login"); return; }
    const { error: err } = await supabase.from("course_enrollments").upsert({ user_id: user.id, course_slug: courseSlug });
    if (err) { setError("Could not enroll. Try again in a moment."); setBusy(false); return; }
    await supabase.rpc("award_achievements");
    setBusy(false);
    router.refresh();
  }

  async function leave() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error: err } = await supabase.from("course_enrollments").delete().eq("user_id", user.id).eq("course_slug", courseSlug);
      if (err) setError("Could not unenroll. Try again in a moment.");
    }
    setBusy(false);
    router.refresh();
  }

  if (enrolled) {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <a href={firstLessonHref} className="btn-primary">Continue learning</a>
          <button onClick={leave} disabled={busy} className="btn-ghost">{busy ? <Spinner /> : "Unenroll"}</button>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button onClick={enroll} disabled={busy} className="btn-primary">{busy && <Spinner />} {signedIn ? "Enroll in this course" : "Log in to enroll"}</button>
        <a href={firstLessonHref} className="btn-ghost">Preview first lesson</a>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
