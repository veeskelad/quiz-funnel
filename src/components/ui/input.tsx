import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex w-full",
        "h-[56px]",
        "rounded-[16px]",
        "bg-surface",
        "border-2 border-border",
        "px-4 py-3",
        "text-text-primary text-base",
        "placeholder:text-text-secondary",
        "focus:outline-none focus:border-border-active focus:ring-0",
        "transition-colors duration-200",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
