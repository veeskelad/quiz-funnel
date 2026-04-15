"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface CheckboxProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
}

const Checkbox = React.forwardRef<HTMLDivElement, CheckboxProps>(
  ({ checked = false, onCheckedChange, className }, ref) => {
    return (
      <div
        ref={ref}
        role="checkbox"
        aria-checked={checked}
        tabIndex={0}
        data-state={checked ? "checked" : "unchecked"}
        onClick={() => onCheckedChange?.(!checked)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onCheckedChange?.(!checked);
          }
        }}
        className={cn(
          "h-6 w-6 shrink-0",
          "rounded-full",
          "border-2 border-border",
          "flex items-center justify-center",
          "transition-all duration-200",
          checked && [
            "bg-[#8C3ACF]",
            "border-transparent",
            "shadow-glow",
          ],
          className
        )}
      >
        {checked && <Check className="h-3.5 w-3.5 text-white" />}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
