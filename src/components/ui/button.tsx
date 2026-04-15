"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "default" | "ghost" | "outline";
  children?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", disabled, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileTap={disabled ? undefined : { scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        className={cn(
          "inline-flex items-center justify-center",
          "h-[54px] w-full",
          "rounded-[16px]",
          "text-white font-[800] text-base",
          "transition-shadow duration-200",
          "disabled:opacity-50 disabled:pointer-events-none",
          variant === "default" && [
            "[background:linear-gradient(45deg,#a955ff,#ea51ff)]",
            "[box-shadow:0_10px_24px_rgba(169,85,255,0.5),0_4px_12px_rgba(234,81,255,0.33)]",
            "hover:[box-shadow:0_14px_32px_rgba(169,85,255,0.6),0_6px_16px_rgba(234,81,255,0.4)]",
          ],
          variant === "ghost" && [
            "bg-transparent",
            "hover:bg-surface",
          ],
          variant === "outline" && [
            "border-2 border-border",
            "bg-transparent",
            "hover:bg-surface",
          ],
          className
        )}
        disabled={disabled}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";

export { Button };
