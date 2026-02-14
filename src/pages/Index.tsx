import React, { useState, useCallback, useRef, useEffect } from 'react';
import { getInitialState, nextStep, generateRandomArray, AlgorithmState, LEETCODE_EXAMPLE } from '@/lib/floyd-algorithm';
import NodeGraph from '@/components/NodeGraph';
import ControlPanel from '@/components/ControlPanel';
import ExplanationPanel from '@/components/ExplanationPanel';
import CodeView from '@/components/CodeView';
import ArrayInput from '@/components/ArrayInput';
import ThemeToggle from '@/components/ThemeToggle';

const Index = () => {
  const [arraySize, setArraySize] = useState(LEETCODE_EXAMPLE.length);
  const [currentArray, setCurrentArray] = useState(LEETCODE_EXAMPLE);
  const [state, setState] = useState<AlgorithmState>(getInitialState());
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1200);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const handleNextStep = useCallback(() => {
    setState((prev) => {
      if (prev.phase === 'complete') return prev;
      return nextStep(prev);
    });
  }, []);

  const handleReset = useCallback(() => {
    stopPlayback();
    setState(getInitialState(currentArray));
  }, [currentArray, stopPlayback]);

  const handlePlay = useCallback(() => setIsPlaying(true), []);
  const handlePause = useCallback(() => stopPlayback(), [stopPlayback]);

  const handleRandomize = useCallback(() => {
    stopPlayback();
    const arr = generateRandomArray(arraySize);
    setCurrentArray(arr);
    setState(getInitialState(arr));
  }, [arraySize, stopPlayback]);

  const handleSizeChange = useCallback((newSize: number) => {
    if (newSize < 4 || newSize > 12) return;
    stopPlayback();
    setArraySize(newSize);
    const arr = generateRandomArray(newSize);
    setCurrentArray(arr);
    setState(getInitialState(arr));
  }, [stopPlayback]);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const handleCustomArray = useCallback((arr: number[]) => {
    stopPlayback();
    setArraySize(arr.length);
    setCurrentArray(arr);
    setState(getInitialState(arr));
  }, [stopPlayback]);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setState((prev) => {
          if (prev.phase === 'complete') {
            setIsPlaying(false);
            return prev;
          }
          return nextStep(prev);
        });
      }, speed);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, speed]);

  return (
    <div className="min-h-screen bg-background p-3 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <header className="text-center space-y-1.5 animate-fade-in relative">
          <div className="absolute right-0 top-0">
            <ThemeToggle />
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight">
            <span className="text-gradient-primary">Floyd's</span>{' '}
            <span className="text-foreground">Cycle Detection</span>
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground max-w-md mx-auto">
            Tortoise & Hare — interactive step-by-step visualization
          </p>
        </header>

        {/* Controls */}
        <div className="animate-fade-in">
          <ControlPanel
            isPlaying={isPlaying}
            isComplete={state.phase === 'complete'}
            speed={speed}
            arraySize={arraySize}
            onPlay={handlePlay}
            onPause={handlePause}
            onNextStep={handleNextStep}
            onReset={handleReset}
            onRandomize={handleRandomize}
            onSpeedChange={handleSpeedChange}
            onSizeChange={handleSizeChange}
          />
        </div>

        {/* Custom array input */}
        <div className="animate-fade-in max-w-lg mx-auto w-full">
          <ArrayInput onApply={handleCustomArray} disabled={isPlaying} />
        </div>

        {/* Array display */}
        <div className="flex items-center justify-center gap-1.5 animate-fade-in flex-wrap">
          <span className="text-xs text-muted-foreground font-mono mr-1">nums =</span>
          <span className="text-xs font-mono text-muted-foreground">[</span>
          {state.array.map((val, i) => {
            const isSlow = i === state.slowIndex && state.phase !== 'idle';
            const isFast = i === state.fastIndex && state.phase !== 'idle';
            const isEntry = state.phase === 'complete' && i === state.entryIndex;
            return (
              <span
                key={i}
                className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-mono font-bold transition-all duration-300 ${
                  isEntry
                    ? 'bg-meeting/20 text-meeting border border-meeting/40'
                    : isSlow && isFast
                    ? 'bg-meeting/15 text-meeting border border-meeting/30'
                    : isSlow
                    ? 'bg-primary/15 text-primary border border-primary/30'
                    : isFast
                    ? 'bg-accent/15 text-accent border border-accent/30'
                    : 'bg-secondary text-secondary-foreground border border-border'
                }`}
              >
                {val}
              </span>
            );
          })}
          <span className="text-xs font-mono text-muted-foreground">]</span>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left: Visualization + Explanation */}
          <div className="lg:col-span-3 space-y-4">
            {/* Graph */}
            <div className="rounded-xl bg-card border border-border p-4 animate-fade-in overflow-hidden">
              <div className="flex items-center gap-4 mb-2">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Tortoise
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent" /> Hare
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-meeting" /> Meeting
                </span>
              </div>
              <NodeGraph state={state} />
            </div>

            {/* Explanation */}
            <ExplanationPanel state={state} />
          </div>

          {/* Right: Code */}
          <div className="lg:col-span-2 animate-fade-in">
            <CodeView activeLine={state.codeLine} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
