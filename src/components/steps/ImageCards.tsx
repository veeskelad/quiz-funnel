"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ImageIcon } from "lucide-react";
import { iconMap } from "@/lib/icon-map";
import type { ImageCardsStep, Answer } from "@/engine/types";

interface ImageCardsProps {
  step: ImageCardsStep;
  currentAnswer?: Answer;
  onAnswer: (stepId: string, answer: Answer) => void;
}

export function ImageCards({ step, currentAnswer, onAnswer }: ImageCardsProps) {
  const selectedValue = currentAnswer?.type === "image" ? currentAnswer.value : null;
  const [locked, setLocked] = useState(false);
  useEffect(() => setLocked(false), [step.id]);
  const cols = step.columns === 3 ? "grid-cols-3" : "grid-cols-2";

  return (
    <div>
      <h2 className="text-[22px] font-semibold text-center mb-6">{step.question}</h2>
      {step.subtitle && (
        <p className="text-text-secondary text-sm text-center mb-6">{step.subtitle}</p>
      )}

      <div className={`grid ${cols} gap-3 auto-rows-fr`}>
        {step.options.map((option) => {
          const isSelected = selectedValue === option.value;
          const LucideIcon = option.icon ? iconMap[option.icon] : null;

          return (
            <motion.button
              key={option.value}
              whileTap={{ scale: 0.97 }}
              aria-label={`Select ${option.label}`}
              onClick={() => {
                if (locked) return;
                setLocked(true);
                onAnswer(step.id, { type: "image", value: option.value });
              }}
              className="option-tile !max-w-none !justify-start"
              data-selected={isSelected ? "true" : undefined}
              aria-pressed={isSelected ? "true" : "false"}
            >
              {LucideIcon ? (
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <LucideIcon className="h-4 w-4" />
                </span>
              ) : option.image ? (
                <div className="relative w-8 h-8 rounded-lg overflow-hidden shrink-0">
                  <Image
                    src={option.image}
                    alt={option.label}
                    fill
                    className="object-cover"
                    sizes="32px"
                  />
                </div>
              ) : (
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <ImageIcon className="h-4 w-4 text-text-secondary" />
                </span>
              )}
              {option.label && <span className="text-left">{option.label}</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
