"use client";

import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  value: number;
}

export function ProgressBar({ value }: ProgressBarProps) {
  return (
    <div className="pb-2">
      <Progress value={value} />
    </div>
  );
}
