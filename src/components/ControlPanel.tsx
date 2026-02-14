import React from 'react';
import { Play, Pause, SkipForward, RotateCcw, Shuffle, Plus, Minus } from 'lucide-react';

interface ControlPanelProps {
  isPlaying: boolean;
  isComplete: boolean;
  speed: number;
  arraySize: number;
  onPlay: () => void;
  onPause: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onRandomize: () => void;
  onSpeedChange: (speed: number) => void;
  onSizeChange: (size: number) => void;
}

const speedLabels: Record<number, string> = {
  2000: '0.5×',
  1200: '1×',
  700: '1.5×',
  400: '2×',
  200: '3×',
};

const speeds = [2000, 1200, 700, 400, 200];

const ControlPanel: React.FC<ControlPanelProps> = ({
  isPlaying,
  isComplete,
  speed,
  arraySize,
  onPlay,
  onPause,
  onNextStep,
  onReset,
  onRandomize,
  onSpeedChange,
  onSizeChange,
}) => {
  const isRunning = isPlaying || (isComplete === false && isPlaying);

  return (
    <div className="w-full rounded-xl bg-card border border-border p-4 space-y-4">
      {/* Playback controls */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {!isPlaying ? (
          <button
            onClick={onPlay}
            disabled={isComplete}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm disabled:opacity-30 hover:opacity-90 transition-all glow-primary"
          >
            <Play size={15} />
            Play
          </button>
        ) : (
          <button
            onClick={onPause}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-all glow-accent"
          >
            <Pause size={15} />
            Pause
          </button>
        )}
        <button
          onClick={onNextStep}
          disabled={isComplete || isPlaying}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground font-medium text-sm disabled:opacity-30 hover:bg-secondary/80 transition-all"
        >
          <SkipForward size={15} />
          Step
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground font-medium text-sm hover:bg-secondary/80 transition-all"
        >
          <RotateCcw size={15} />
          Reset
        </button>
        <div className="w-px h-6 bg-border mx-1 hidden sm:block" />
        <button
          onClick={onRandomize}
          disabled={isPlaying}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary/10 text-primary font-medium text-sm disabled:opacity-30 hover:bg-primary/20 transition-all border border-primary/20"
        >
          <Shuffle size={15} />
          Random
        </button>
      </div>

      {/* Size & Speed */}
      <div className="flex items-center justify-center gap-6 flex-wrap">
        {/* Array size */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">Size</span>
          <button
            onClick={() => onSizeChange(arraySize - 1)}
            disabled={arraySize <= 4 || isPlaying}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-secondary text-secondary-foreground disabled:opacity-30 hover:bg-secondary/80 transition-all text-xs"
          >
            <Minus size={13} />
          </button>
          <span className="w-8 text-center font-mono text-sm font-bold text-foreground">{arraySize}</span>
          <button
            onClick={() => onSizeChange(arraySize + 1)}
            disabled={arraySize >= 12 || isPlaying}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-secondary text-secondary-foreground disabled:opacity-30 hover:bg-secondary/80 transition-all text-xs"
          >
            <Plus size={13} />
          </button>
        </div>

        <div className="w-px h-5 bg-border hidden sm:block" />

        {/* Speed */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">Speed</span>
          <div className="flex rounded-lg overflow-hidden border border-border">
            {speeds.map((s) => (
              <button
                key={s}
                onClick={() => onSpeedChange(s)}
                className={`px-2.5 py-1 text-xs font-mono font-semibold transition-all ${
                  speed === s
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {speedLabels[s]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
