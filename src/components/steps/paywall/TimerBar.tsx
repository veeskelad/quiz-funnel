"use client";

import { Clock } from "lucide-react";

interface TimerBarProps {
  timeLeft: string;
  urgent: boolean;
  onGetPlan: () => void;
}

export function TimerBar({ timeLeft, urgent, onGetPlan }: TimerBarProps) {
  return (
    <div className="sticky top-0 z-50 flex items-center justify-between px-4 py-2.5 bg-[linear-gradient(45deg,#a955ff,#ea51ff)]">
      <span className="flex items-center gap-1.5 text-white text-sm font-semibold">
        <Clock className="w-4 h-4 opacity-90" />
        Expires in{" "}
        <span
          className={urgent ? "animate-pulse text-red-300" : ""}
          style={{ fontVariantNumeric: "tabular-nums", minWidth: "3.25rem", display: "inline-block" }}
        >
          {timeLeft}
        </span>
      </span>
      <button
        onClick={onGetPlan}
        className="bg-white/20 hover:bg-white/30 text-white text-xs font-bold min-h-11 px-4 py-2.5 rounded-full transition-colors"
      >
        Get My Plan ↓
      </button>
    </div>
  );
}
