import React, { useState } from 'react';
import { Check, X, AlertTriangle } from 'lucide-react';

interface ArrayInputProps {
  onApply: (arr: number[]) => void;
  disabled: boolean;
}

function validateArray(input: string): { valid: boolean; array: number[]; error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { valid: false, array: [], error: 'Enter comma-separated numbers' };

  // Remove surrounding brackets if present
  const cleaned = trimmed.replace(/^\[/, '').replace(/\]$/, '').trim();
  if (!cleaned) return { valid: false, array: [], error: 'Array is empty' };

  const parts = cleaned.split(',').map((s) => s.trim());
  if (parts.some((p) => p === '' || isNaN(Number(p)))) {
    return { valid: false, array: [], error: 'Invalid number found' };
  }

  const nums = parts.map(Number);

  if (nums.length < 4) return { valid: false, array: nums, error: 'Need at least 4 elements' };
  if (nums.length > 12) return { valid: false, array: nums, error: 'Max 12 elements' };

  // Validate for Floyd's: values must be in [0, n-1] range to act as valid pointers
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    if (!Number.isInteger(nums[i]) || nums[i] < 0 || nums[i] >= n) {
      return { valid: false, array: nums, error: `Values must be integers in [0, ${n - 1}]` };
    }
  }

  // Check there's at least one duplicate (needed for cycle)
  const unique = new Set(nums);
  if (unique.size === nums.length) {
    return { valid: false, array: nums, error: 'Must contain at least one duplicate' };
  }

  return { valid: true, array: nums, error: '' };
}

const ArrayInput: React.FC<ArrayInputProps> = ({ onApply, disabled }) => {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleApply = () => {
    const result = validateArray(inputValue);
    if (result.valid) {
      onApply(result.array);
      setError('');
    } else {
      setError(result.error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleApply();
  };

  const handleClear = () => {
    setInputValue('');
    setError('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div
          className={`flex-1 flex items-center rounded-lg border transition-all bg-muted/30 ${
            error
              ? 'border-destructive/50'
              : isFocused
              ? 'border-primary/50'
              : 'border-border'
          }`}
        >
          <span className="pl-3 text-xs text-muted-foreground font-mono select-none">[</span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value.slice(0, 60));
              setError('');
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder="1, 3, 4, 2, 2"
            disabled={disabled}
            className="flex-1 bg-transparent px-1 py-2 text-sm font-mono text-foreground placeholder:text-muted-foreground/40 outline-none disabled:opacity-40"
          />
          <span className="pr-2 text-xs text-muted-foreground font-mono select-none">]</span>
          {inputValue && (
            <button
              onClick={handleClear}
              className="pr-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          onClick={handleApply}
          disabled={disabled || !inputValue.trim()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary/10 text-primary font-medium text-sm disabled:opacity-30 hover:bg-primary/20 transition-all border border-primary/20"
        >
          <Check size={14} />
          Apply
        </button>
      </div>
      {error && (
        <p className="flex items-center gap-1 text-xs text-destructive animate-fade-in">
          <AlertTriangle size={12} />
          {error}
        </p>
      )}
      <p className="text-[10px] text-muted-foreground/60">
        Comma-separated integers. Values must be in [0, length-1] with at least one duplicate. Size: 4–12.
      </p>
    </div>
  );
};

export default ArrayInput;
