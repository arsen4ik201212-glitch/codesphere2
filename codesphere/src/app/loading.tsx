import { Spinner } from "@/components/ui";
export default function Loading() {
  return <div className="flex min-h-[50vh] items-center justify-center gap-2 text-muted"><Spinner /> Loading…</div>;
}
