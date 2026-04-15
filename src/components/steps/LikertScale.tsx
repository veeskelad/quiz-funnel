"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { LikertStep, Answer } from "@/engine/types";

interface LikertScaleProps {
  step: LikertStep;
  currentAnswer?: Answer;
  onAnswer: (stepId: string, answer: Answer) => void;
}

export function LikertScale({ step, currentAnswer, onAnswer }: LikertScaleProps) {
  const selectedValue = currentAnswer?.type === "likert" ? currentAnswer.value : null;
  const [locked, setLocked] = useState(false);
  useEffect(() => setLocked(false), [step.id]);

  const values: number[] = [];
  for (let i = step.min; i <= step.max; i++) {
    values.push(i);
  }

  return (
    <div>
      <h2 className="text-[22px] font-semibold text-center mb-6">{step.statement}</h2>
      {step.subtitle && (
        <p className="text-text-secondary text-sm text-center mb-6">{step.subtitle}</p>
      )}

      <div className="flex gap-3 justify-center mb-3">
        {values.map((num) => {
          const isSelected = selectedValue === num;

          return (
            <motion.button
              key={num}
              whileHover={!isSelected ? { scale: 1.05, backgroundColor: "rgba(169, 85, 255, 0.15)", color: "#FFFFFF" } : { scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={`${num} out of ${step.max}`}
              onClick={() => {
                if (locked) return;
                setLocked(true);
                onAnswer(step.id, { type: "likert", value: num });
              }}
              className={[
                "flex-1 h-[56px] rounded-xl text-lg font-bold",
                "flex items-center justify-center transition-all duration-200",
                isSelected
                  ? "gradient-fill text-white shadow-glow border-0"
                  : "bg-surface border-2 border-border text-text-secondary",
              ].join(" ")}
            >
              {num}
            </motion.button>
          );
        })}
      </div>

      <div className="flex justify-between text-xs text-text-secondary gap-3">
        <span>{step.minLabel}</span>
        <span>{step.maxLabel}</span>
      </div>
    </div>
  );
}
