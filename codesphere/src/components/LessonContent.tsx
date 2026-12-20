import { Lightbulb } from "lucide-react";
import type { Block } from "@/content";
import { CodeBlock } from "./CodeBlock";
import { Inline } from "./Inline";

function IO({ input, output }: { input: string; output: string }) {
  return (
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      {[["Input", input], ["Output", output]].map(([label, text]) => (
        <div key={label} className="rounded-lg border border-line/40 bg-surface/60">
          <p className="border-b border-line/30 px-3 py-1.5 text-xs font-medium text-muted">{label}</p>
          <pre className="overflow-x-auto whitespace-pre-wrap p-3 font-mono text-[13px]">{text}</pre>
        </div>
      ))}
    </div>
  );
}

export function LessonContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-lesson">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p": return <p key={i}><Inline text={b.text} /></p>;
          case "h": return <h3 key={i}>{b.text}</h3>;
          case "ul": return <ul key={i}>{b.items.map((it, k) => <li key={k}><Inline text={it} /></li>)}</ul>;
          case "code": return <CodeBlock key={i} code={b.code} lang={b.lang} title={b.title} />;
          case "io": return <IO key={i} input={b.input} output={b.output} />;
          case "steps":
            return (
              <div key={i} className="card my-4 p-4">
                {b.title && <p className="mb-2 text-sm font-semibold">{b.title}</p>}
                <ol className="space-y-2">
                  {b.items.map((it, k) => (
                    <li key={k} className="flex gap-3 text-sm leading-6">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet/20 text-xs font-medium text-violet">{k + 1}</span>
                      <span><Inline text={it} /></span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          case "tip":
            return (
              <div key={i} className="my-4 flex gap-3 rounded-lg border border-azure/30 bg-azure/10 p-3 text-sm leading-6">
                <Lightbulb size={16} className="mt-1 shrink-0 text-azure" />
                <p><Inline text={b.text} /></p>
              </div>
            );
        }
      })}
    </div>
  );
}
