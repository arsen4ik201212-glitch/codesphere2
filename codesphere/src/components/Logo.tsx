import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight" aria-label="CodeSphere home">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgb(139 92 246)" />
            <stop offset="1" stopColor="rgb(59 130 246)" />
          </linearGradient>
        </defs>
        <circle cx="13" cy="13" r="12" fill="url(#lg)" />
        <path d="M10 9l-4 4 4 4M16 9l4 4-4 4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>CodeSphere</span>
    </Link>
  );
}
