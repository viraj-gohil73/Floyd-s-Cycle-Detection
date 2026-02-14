import React from 'react';
import { CODE_LINES } from '@/lib/floyd-algorithm';

interface CodeViewProps {
  activeLine: number;
}

const lineToHighlight: Record<number, number[]> = {
  0: [],
  1: [1],
  2: [2],
  3: [3, 4],
  4: [4, 5, 6],
  5: [7],
  6: [3, 4],
  7: [8, 9],
  8: [10, 11, 12],
  9: [14],
};

const CodeView: React.FC<CodeViewProps> = ({ activeLine }) => {
  const highlighted = lineToHighlight[activeLine] || [];

  return (
    <div className="rounded-xl bg-code-bg border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
          Code — JavaScript
        </h3>
        <div className="flex gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-accent/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-meeting/60" />
        </div>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="font-mono text-[13px] leading-6">
          {CODE_LINES.map((line, i) => {
            const isActive = highlighted.includes(i);
            return (
              <div
                key={i}
                className={`px-3 py-0.5 rounded-sm transition-all duration-300 ${
                  isActive
                    ? 'bg-primary/10 border-l-2 border-primary text-foreground'
                    : 'border-l-2 border-transparent text-muted-foreground/70'
                }`}
              >
                <span className="inline-block w-6 text-right mr-4 text-muted-foreground/40 select-none text-xs">
                  {i + 1}
                </span>
                {line}
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
};

export default CodeView;
