/** Renders text where `backticked` parts become inline code. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") && p.endsWith("`") ? <code key={i} className="inline">{p.slice(1, -1)}</code> : <span key={i}>{p}</span>
      )}
    </>
  );
}
