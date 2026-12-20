// Copies the course/lesson/problem catalog from src/content into Supabase.
// Uses the service-role key, which must stay on your machine (never in the browser).
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { courses, problems } from "../src/content";

config({ path: ".env.local" });
config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function run() {
  const { error: e1 } = await db.from("courses").upsert(
    courses.map((c, i) => ({
      slug: c.slug, title: c.title, language: c.language, level: c.level,
      description: c.description, lesson_count: c.lessons.length, position: i,
    }))
  );
  if (e1) throw e1;

  const lessonRows = courses.flatMap((c) =>
    c.lessons.map((l, i) => ({ course_slug: c.slug, slug: l.slug, title: l.title, summary: l.summary, position: i }))
  );
  const { error: e2 } = await db.from("lessons").upsert(lessonRows, { onConflict: "course_slug,slug" });
  if (e2) throw e2;

  const { error: e3 } = await db.from("problems").upsert(
    problems.map((p) => ({ slug: p.slug, title: p.title, difficulty: p.difficulty, topic: p.topic }))
  );
  if (e3) throw e3;

  console.log(`Seeded ${courses.length} courses, ${lessonRows.length} lessons, ${problems.length} problems.`);
}
run().catch((e) => { console.error(e); process.exit(1); });
