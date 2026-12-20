"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut } from "lucide-react";
import clsx from "clsx";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "./ThemeToggle";
import { Avatar } from "./Avatar";

interface Props { user: { username: string; color: string } | null; configured: boolean }

const links = [
  { href: "/courses", label: "Courses" },
  { href: "/practice", label: "Practice" },
];

export function NavClient({ user, configured }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const all = user ? [{ href: "/dashboard", label: "Dashboard" }, ...links] : links;

  async function signOut() {
    setBusy(true);
    await createClient().auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
    setBusy(false);
  }

  const linkCls = (href: string) =>
    clsx("rounded-md px-3 py-2 text-sm transition-colors", pathname.startsWith(href) ? "bg-raised text-ink" : "text-muted hover:text-ink");

  return (
    <>
      <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
        {all.map((l) => <Link key={l.href} href={l.href} className={linkCls(l.href)}>{l.label}</Link>)}
      </nav>

      <div className="hidden items-center gap-2 md:flex">
        <ThemeToggle />
        {user ? (
          <>
            <Link href="/profile" className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-raised" aria-label="Your profile">
              <Avatar name={user.username} color={user.color} size={28} />
              <span className="text-sm">{user.username}</span>
            </Link>
            <button onClick={signOut} disabled={busy} className="btn-ghost !px-2.5" aria-label="Sign out"><LogOut size={16} /></button>
          </>
        ) : configured ? (
          <>
            <Link href="/login" className="btn-ghost">Log in</Link>
            <Link href="/register" className="btn-primary">Sign up free</Link>
          </>
        ) : null}
      </div>

      <div className="flex items-center gap-2 md:hidden">
        <ThemeToggle />
        <button className="btn-ghost !px-2.5" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full border-b border-line/40 bg-bg/95 p-4 backdrop-blur md:hidden">
          <div className="flex flex-col gap-1">
            {all.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={linkCls(l.href)}>{l.label}</Link>)}
            {user ? (
              <>
                <Link href="/profile" onClick={() => setOpen(false)} className={linkCls("/profile")}>Profile ({user.username})</Link>
                <button onClick={signOut} disabled={busy} className="btn-ghost mt-2">Sign out</button>
              </>
            ) : configured ? (
              <div className="mt-2 flex gap-2">
                <Link href="/login" onClick={() => setOpen(false)} className="btn-ghost flex-1">Log in</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">Sign up</Link>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
