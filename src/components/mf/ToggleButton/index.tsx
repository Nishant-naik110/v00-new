import React from 'react';
import { cn } from "@/lib/utils";

export interface ToggleOption {
  label: string;
  value: string;
}

interface ToggleButtonProps {
  options: ToggleOption[];
  selectedValue: string;
  onChange: (value: string) => void;
  className?: string;
}

export const ToggleButton: React.FC<ToggleButtonProps> = ({
  options,
  selectedValue,
  onChange,
  className,
}) => {
  const selectedIndex = options.findIndex(opt => opt.value === selectedValue);
  const buttonCount = options.length;

  return (
    <div
      className={cn(
        "relative inline-flex h-8 items-center rounded-full border border-muted-foreground bg-background p-1 cursor-pointer",
        className
      )}
      onClick={() => {
        const nextIndex = (selectedIndex + 1) % buttonCount;
        onChange(options[nextIndex].value);
      }}
    >
      <div
        className="absolute h-6 rounded-full transition-all duration-200 ease-in-out bg-primary"
        style={{
          width: `calc(50% - 4px)`,
          left: selectedIndex === 0 ? '2px' : 'calc(50% + 2px)'

        }}
      />
      {options.map((option, index) => (
        <span
          key={option.value}
          className={cn(
            "relative z-10 flex h-6 items-center justify-center text-sm font-medium transition-colors px-8",
            selectedValue === option.value ? "text-white" : "text-foreground"
          )}
        >
          {option.label}
        </span>
      ))}
    </div>
  );
}; 