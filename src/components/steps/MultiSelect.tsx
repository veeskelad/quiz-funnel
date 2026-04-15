"use client";

import { useState, useEffect, useId } from "react";
import { motion } from "framer-motion";
import { iconMap } from "@/lib/icon-map";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MultiSelectStep, Answer } from "@/engine/types";

interface MultiSelectProps {
  step: MultiSelectStep;
  currentAnswer?: Answer;
  onAnswer: (stepId: string, answer: Answer) => void;
  onContinue: () => void;
}

export function MultiSelect({
  step,
  currentAnswer,
  onAnswer,
  onContinue,
}: MultiSelectProps) {
  const [selected, setSelected] = useState<string[]>(() =>
    currentAnswer?.type === "multi" ? currentAnswer.values : []
  );

  // Reset local state when step changes
  useEffect(() => {
    setSelected(currentAnswer?.type === "multi" ? currentAnswer.values : []);
  }, [step.id, currentAnswer]);

  function toggle(value: string) {
    const next = selected.includes(value)
      ? selected.filter((v) => v !== value)
      : step.maxSelect && selected.length >= step.maxSelect
        ? selected
        : [...selected, value];
    setSelected(next);
    onAnswer(step.id, { type: "multi", values: next });
  }

  const minRequired = step.minSelect ?? 1;
  const questionId = useId();

  return (
    <div>
      <h2 id={questionId} className="text-[22px] font-semibold text-center mb-6">{step.question}</h2>
      <p className="text-text-secondary text-sm text-center mb-6">
        {step.subtitle ?? "Choose all that apply"}
      </p>

      <div role="group" aria-labelledby={questionId} className="options-grid">
        {step.options.map((option) => {
          const checked = selected.includes(option.value);
          const LucideIcon = option.icon
            ? iconMap[option.icon]
            : null;

          return (
            <motion.button
              key={option.value}
              role="checkbox"
              aria-checked={checked}
              whileTap={{ scale: 0.97 }}
              className="option-tile"
              data-selected={checked ? "true" : undefined}
              onClick={() => toggle(option.value)}
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-white/20"
                data-selected={checked ? "true" : undefined}
              >
                {checked && <Check className="h-3 w-3" />}
              </span>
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

      <div className="mt-6">
        <Button
          disabled={selected.length < minRequired}
          onClick={onContinue}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
