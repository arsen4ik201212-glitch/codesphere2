import type { Metadata } from "next";
import { problems } from "@/content";
import { PracticeList } from "@/components/PracticeList";
import { getCurrentUser, getSolvedProblems } from "@/lib/data";

export const metadata: Metadata = { title: "Practice" };

export default async function PracticePage() {
  const user = await getCurrentUser();
  const solved = user ? await getSolvedProblems(user.id) : [];
  return (
    <div className="py-10">
      <h1 className="text-3xl font-bold">Practice</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">
        Solve problems in the editor, use hints when stuck, then compare with the full explanation.
        {!user && " Log in to save your solutions and track what you have solved."}
      </p>
      <PracticeList problems={problems.map(({ slug, title, difficulty, topic }) => ({ slug, title, difficulty, topic }))} solved={solved} />
    </div>
  );
}
