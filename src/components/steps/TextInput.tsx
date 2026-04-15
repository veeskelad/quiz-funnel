"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { TextInputStep, Answer, TextAnswer } from "@/engine/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TextInputProps {
  step: TextInputStep;
  currentAnswer?: Answer;
  onAnswer: (stepId: string, answer: Answer) => void;
  onContinue: () => void;
}

export function TextInput({
  step,
  currentAnswer,
  onAnswer,
  onContinue,
}: TextInputProps) {
  const [value, setValue] = useState(() => {
    if (currentAnswer && currentAnswer.type === "text") {
      return (currentAnswer as TextAnswer).value;
    }
    return "";
  });

  useEffect(() => {
    if (currentAnswer && currentAnswer.type === "text") {
      setValue((currentAnswer as TextAnswer).value);
    }
  }, [currentAnswer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
  };

  const handleSubmit = () => {
    if (step.validation?.pattern) {
      const regex = new RegExp(step.validation.pattern);
      if (!regex.test(value)) return;
    }
    onAnswer(step.id, { type: "text", value });
    onContinue();
  };

  const isDisabled = (() => {
    const v = step.validation;
    if (!v) return false;
    if (v.required && value.trim() === "") return true;
    if (v.minLength != null && value.length < v.minLength) return true;
    return false;
  })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6"
    >
      <div>
        <h2 className="text-[22px] font-semibold text-center mb-6 text-text-primary">
          {step.question}
        </h2>
        {step.subtitle && (
          <p className="text-text-secondary text-sm text-center">{step.subtitle}</p>
        )}
      </div>

      <Input
        id={`input-${step.id}`}
        value={value}
        onChange={handleChange}
        placeholder={step.placeholder}
        maxLength={step.validation?.maxLength}
        aria-label={step.question}
        aria-required={step.validation?.required ?? false}
      />

      <Button disabled={isDisabled} onClick={handleSubmit}>
        Continue
      </Button>
    </motion.div>
  );
}
