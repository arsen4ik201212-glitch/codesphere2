import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Structured programming courses and practice problems, from your first program to contest-level algorithms.</p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-medium">Learn</p>
          <ul className="space-y-1.5 text-muted">
            <li><Link className="hover:text-ink" href="/courses">All courses</Link></li>
            <li><Link className="hover:text-ink" href="/courses/cpp-beginner">C++ for beginners</Link></li>
            <li><Link className="hover:text-ink" href="/courses/python-beginner">Python for beginners</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-medium">Practice</p>
          <ul className="space-y-1.5 text-muted">
            <li><Link className="hover:text-ink" href="/practice">Problem set</Link></li>
            <li><Link className="hover:text-ink" href="/dashboard">Your dashboard</Link></li>
            <li><Link className="hover:text-ink" href="/profile">Your profile</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line/30 py-4 text-center text-xs text-muted">© {new Date().getFullYear()} CodeSphere</p>
    </footer>
  );
}
