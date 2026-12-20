# CodeSphere

A programming education platform: 7 courses (41 lessons), 10 practice problems, accounts, progress tracking, streaks and achievements.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (auth + Postgres) · Monaco Editor

## Quick start

```bash
npm install
cp .env.example .env.local        # then fill in the three values (see below)
npm run dev                        # http://localhost:3000
```

Courses, lessons and the problem list work without any configuration. Accounts and progress need Supabase.

## Supabase setup (about 5 minutes)

1. Create a free project at https://supabase.com.
2. **Project Settings > API**: copy the Project URL and the `anon` public key into `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
3. **SQL Editor**: paste the whole of `supabase/schema.sql` and run it. This creates the tables, row-level security
   policies, the profile trigger, the achievement rules and the achievement catalog.
4. Copy the `service_role` key (same API page) into `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`, then run:
   ```bash
   npm run seed
   ```
   This copies the course, lesson and problem catalog into the database. Run it again whenever you edit `src/content`.
5. **Authentication > Providers > Email**: for quick local testing you can turn off "Confirm email".
   With it on, new users must click the link in their email before logging in.
6. **Authentication > URL Configuration**: set the Site URL to `http://localhost:3000` (and your real domain in production).

> The `service_role` key bypasses all security rules. It is only used by `npm run seed` on your machine.
> It has no `NEXT_PUBLIC_` prefix, so Next.js never sends it to the browser. Never commit `.env.local`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run seed` | Upsert the catalog into Supabase |

## Project structure

```
src/
  app/                  Routes: / courses practice dashboard profile login register
  components/           Reusable UI (CourseCard, CodeBlock, LessonContent, PracticeWorkspace, ...)
  content/              The curriculum: one file per course, problems.ts, types.ts
  lib/
    supabase/           Browser client, server client, session middleware helper
    data.ts             Server-side data fetchers
    stats.ts            Streaks, per-course progress, weekly activity
    validation.ts       Form validation
  middleware.ts         Refreshes the session; protects /dashboard and /profile
supabase/schema.sql     Tables, RLS policies, triggers, achievement function
scripts/seed.ts         Catalog seeding (service role, local only)
```

### How content is stored

Lesson text and problems live in TypeScript files in `src/content/` so they are versioned, type-checked and fast.
The database holds a copy of the catalog (for relations and reporting) plus everything per-user:
enrollments, completed lessons, saved solutions and earned achievements. To add a lesson, add an object to a course file and run `npm run seed`.

### Security model

- Row Level Security is enabled on every table. Users can read and write only their own enrollments, progress and submissions.
- The catalog tables are read-only for clients.
- Users cannot insert achievements directly. They are granted by the `award_achievements()` database function, which checks the user's real progress.
- Redirects after login only accept same-site paths.

## Honest limitations

- **No code execution.** The practice page has a real Monaco editor and saves your solutions, but it does not compile or judge code.
  You test locally and mark a problem solved yourself. Adding a judge needs a sandboxed runner (for example a self-hosted Judge0 or Piston instance called from a server route).
- **Testimonials are sample copy**, labelled as such on the page. Replace `src/content/testimonials.ts` with real feedback.
- The streak shown on the dashboard is computed in UTC.

## Deploying

Deploy to Vercel (or any Node host). Add the three environment variables in the host's settings, add your production URL to Supabase's
URL Configuration, and run `npm run seed` once against the production project.
