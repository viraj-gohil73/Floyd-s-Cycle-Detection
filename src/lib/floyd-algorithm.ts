export interface AlgorithmState {
  array: number[];
  nodes: NodeData[];
  slowIndex: number;
  fastIndex: number;
  phase: 'idle' | 'detecting' | 'found-meeting' | 'finding-entry' | 'complete';
  meetingIndex: number | null;
  entryIndex: number | null;
  step: number;
  explanation: string;
  codeLine: number;
  duplicate: number;
  visitedSlow: number[];
  visitedFast: number[];
}

export interface NodeData {
  value: number;
  index: number;
  nextIndex: number;
}

export const LEETCODE_EXAMPLE = [1, 3, 4, 2, 2];

export function generateRandomArray(size: number): number[] {
  // Generate array of size `size` with values in [1, size-1], ensuring exactly one duplicate
  const n = size;
  const duplicate = Math.floor(Math.random() * (n - 1)) + 1; // duplicate value in [1, n-1]
  
  // Create array with values 1..n-1, then add the duplicate
  const values: number[] = [];
  for (let i = 1; i < n; i++) {
    values.push(i);
  }
  values.push(duplicate);
  
  // Shuffle (Fisher-Yates)
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  
  return values;
}

export function buildNodes(arr: number[]): NodeData[] {
  return arr.map((value, index) => ({
    value,
    index,
    nextIndex: value,
  }));
}

export function getInitialState(array?: number[]): AlgorithmState {
  const arr = array ?? LEETCODE_EXAMPLE;
  return {
    array: arr,
    nodes: buildNodes(arr),
    slowIndex: 0,
    fastIndex: 0,
    phase: 'idle',
    meetingIndex: null,
    entryIndex: null,
    step: 0,
    explanation: `Press Play to start Floyd's Cycle Detection on nums = [${arr.join(', ')}]. Each value is a pointer to the next index.`,
    codeLine: 0,
    duplicate: -1,
    visitedSlow: [0],
    visitedFast: [0],
  };
}

export function nextStep(state: AlgorithmState): AlgorithmState {
  const { array, slowIndex, fastIndex, phase, step, visitedSlow, visitedFast } = state;

  if (phase === 'idle') {
    const s = array[0];
    const f = array[array[0]];
    return {
      ...state,
      phase: 'detecting',
      slowIndex: s,
      fastIndex: f,
      step: 1,
      explanation: `Phase 1: Detect cycle. Slow → nums[0] = ${s}. Fast → nums[nums[0]] = ${f}. Slow moves 1 step, fast moves 2 — if there's a cycle, they MUST meet.`,
      codeLine: 3,
      visitedSlow: [...visitedSlow, s],
      visitedFast: [...visitedFast, array[0], f],
    };
  }

  if (phase === 'detecting') {
    const newSlow = array[slowIndex];
    const newFast = array[array[fastIndex]];

    if (newSlow === newFast) {
      return {
        ...state,
        slowIndex: newSlow,
        fastIndex: newFast,
        phase: 'found-meeting',
        meetingIndex: newSlow,
        step: step + 1,
        explanation: `🎯 They meet at index ${newSlow}! A cycle exists. Now we find the entry point — the duplicate.`,
        codeLine: 5,
        visitedSlow: [...visitedSlow, newSlow],
        visitedFast: [...visitedFast, array[fastIndex], newFast],
      };
    }

    return {
      ...state,
      slowIndex: newSlow,
      fastIndex: newFast,
      step: step + 1,
      explanation: `Slow → idx ${newSlow} (val ${array[newSlow]}). Fast → idx ${newFast} (val ${array[newFast]}). Not met yet.`,
      codeLine: 4,
      visitedSlow: [...visitedSlow, newSlow],
      visitedFast: [...visitedFast, array[fastIndex], newFast],
    };
  }

  if (phase === 'found-meeting') {
    return {
      ...state,
      phase: 'finding-entry',
      slowIndex: 0,
      step: step + 1,
      explanation: `Phase 2: Reset slow to 0, keep fast at meeting point (idx ${state.meetingIndex}). Both move 1 step now.`,
      codeLine: 7,
      visitedSlow: [0],
      visitedFast: [state.fastIndex],
    };
  }

  if (phase === 'finding-entry') {
    const newSlow = array[slowIndex];
    const newFast = array[fastIndex];

    if (newSlow === newFast) {
      return {
        ...state,
        slowIndex: newSlow,
        fastIndex: newFast,
        phase: 'complete',
        entryIndex: newSlow,
        duplicate: array[newSlow],
        step: step + 1,
        explanation: `✅ Both meet at index ${newSlow}! Duplicate number = ${array[newSlow]}. The cycle entry is the answer.`,
        codeLine: 9,
        visitedSlow: [...visitedSlow, newSlow],
        visitedFast: [...visitedFast, newFast],
      };
    }

    return {
      ...state,
      slowIndex: newSlow,
      fastIndex: newFast,
      step: step + 1,
      explanation: `Slow → idx ${newSlow}. Fast → idx ${newFast}. Both move 1 step. Not at entry yet.`,
      codeLine: 8,
      visitedSlow: [...visitedSlow, newSlow],
      visitedFast: [...visitedFast, newFast],
    };
  }

  return state;
}

export const CODE_LINES = [
  'function findDuplicate(nums) {',
  '  let slow = nums[0];',
  '  let fast = nums[nums[0]];',
  '  // Phase 1: Detect cycle',
  '  while (slow !== fast) {',
  '    slow = nums[slow];',
  '    fast = nums[nums[fast]];',
  '  }',
  '  // Phase 2: Find entry point',
  '  slow = 0;',
  '  while (slow !== fast) {',
  '    slow = nums[slow];',
  '    fast = nums[fast];',
  '  }',
  '  return slow; // duplicate number',
  '}',
];
