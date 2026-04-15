"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { iconMap } from "@/lib/icon-map";
import type { SingleSelectStep, Answer } from "@/engine/types";

interface SingleSelectProps {
  step: SingleSelectStep;
  currentAnswer?: Answer;
  onAnswer: (stepId: string, answer: Answer) => void;
}

export function SingleSelect({ step, currentAnswer, onAnswer }: SingleSelectProps) {
  const selectedValue = currentAnswer?.type === "single" ? currentAnswer.value : null;
  const [locked, setLocked] = useState(false);
  useEffect(() => setLocked(false), [step.id]);

  return (
    <div>
      <h2 className="text-[22px] font-semibold text-center mb-6">{step.question}</h2>
      {step.subtitle && (
        <p className="text-text-secondary text-sm text-center mb-6">{step.subtitle}</p>
      )}

      <div className="options-grid">
        {step.options.map((option) => {
          const LucideIcon = option.icon
            ? iconMap[option.icon]
            : null;

          return (
            <motion.button
              key={option.value}
              whileTap={{ scale: 0.97 }}
              className="option-tile"
              data-selected={selectedValue === option.value ? "true" : undefined}
              aria-pressed={selectedValue === option.value ? "true" : "false"}
              onClick={() => {
                if (locked) return;
                setLocked(true);
                onAnswer(step.id, { type: "single", value: option.value });
              }}
            >
              {LucideIcon && (
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <LucideIcon className="h-4 w-4" />
                </span>
              )}
              <span>{option.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
