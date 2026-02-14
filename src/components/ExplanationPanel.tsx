import React from 'react';
import { AlgorithmState } from '@/lib/floyd-algorithm';

interface ExplanationPanelProps {
  state: AlgorithmState;
}

const phaseLabels: Record<string, { label: string; color: string }> = {
  idle: { label: 'Ready', color: 'text-muted-foreground' },
  detecting: { label: 'Phase 1: Detecting Cycle', color: 'text-primary' },
  'found-meeting': { label: 'Meeting Point Found!', color: 'text-meeting' },
  'finding-entry': { label: 'Phase 2: Finding Entry', color: 'text-accent' },
  complete: { label: 'Complete ✅', color: 'text-meeting' },
};

const ExplanationPanel: React.FC<ExplanationPanelProps> = ({ state }) => {
  const phaseInfo = phaseLabels[state.phase];

  return (
    <div className="rounded-xl bg-card border border-border p-5 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
          Explanation
        </h3>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-bold ${phaseInfo.color}`}>{phaseInfo.label}</span>
          <span className="text-xs text-muted-foreground">Step {state.step}</span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-foreground/90">{state.explanation}</p>

      <div className="grid grid-cols-3 gap-3 pt-2">
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">🐢 Slow</div>
          <div className="text-lg font-bold text-primary font-mono">{state.slowIndex}</div>
        </div>
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">🐇 Fast</div>
          <div className="text-lg font-bold text-accent font-mono">{state.fastIndex}</div>
        </div>
        <div className="rounded-lg bg-muted/50 p-3 text-center">
          <div className="text-xs text-muted-foreground mb-1">Duplicate</div>
          <div className="text-lg font-bold text-meeting font-mono">
            {state.duplicate >= 0 ? state.duplicate : '—'}
          </div>
        </div>
      </div>

      {/* Array info */}
      <div className="flex items-center gap-2 pt-1">
        <span className="text-xs text-muted-foreground">
          Find the Duplicate Number — nums = [{state.array.join(', ')}]
        </span>
      </div>
    </div>
  );
};

export default ExplanationPanel;
