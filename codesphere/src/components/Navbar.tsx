import { getCurrentUser, getProfile } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { Logo } from "./Logo";
import { NavClient } from "./NavClient";

export async function Navbar() {
  const user = await getCurrentUser();
  const profile = user ? await getProfile(user.id) : null;
  const shown = user ? { username: profile?.username ?? user.email?.split("@")[0] ?? "student", color: profile?.avatar_color ?? "#8b5cf6" } : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line/30 bg-bg/80 backdrop-blur">
      <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />
        <NavClient user={shown} configured={isSupabaseConfigured} />
      </div>
    </header>
  );
}
