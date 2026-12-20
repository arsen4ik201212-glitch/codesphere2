import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Shown on account pages when .env.local is missing, so setup problems are obvious. */
export function ConfigNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div role="alert" className="mx-auto mt-6 max-w-3xl rounded-lg border border-warn/40 bg-warn/10 p-4 text-sm">
      <p className="font-medium">Supabase is not configured</p>
      <p className="mt-1 text-muted">
        Accounts and progress are turned off. Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env.local</code>,
        add your project URL and anon key, and restart the dev server. Courses and lessons stay readable without it. See README.md.
      </p>
    </div>
  );
}
