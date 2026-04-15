import type { QuizConfig, Step } from "@/engine/types";

import breakupConfig from "@/config/quizzes/breakup.json";
import burnoutConfig from "@/config/quizzes/burnout.json";
import confidenceConfig from "@/config/quizzes/confidence.json";

const quizConfigs: Record<string, QuizConfig> = {
  breakup: breakupConfig as QuizConfig,
  burnout: burnoutConfig as QuizConfig,
  confidence: confidenceConfig as QuizConfig,
};

interface ValidationResult {
  valid: boolean;
}

export function validateAnswer(
  quizSlug: string,
  stepId: string,
  stepType: string,
  answerValue: unknown
): ValidationResult {
  const config = quizConfigs[quizSlug];
  if (!config) return { valid: false };

  const step = config.steps.find((s: Step) => s.id === stepId);
  if (!step) return { valid: false };
  if (step.type !== stepType) return { valid: false };

  switch (step.type) {
    case "single-select": {
      if (typeof answerValue !== "object" || answerValue === null) return { valid: false };
      const ans = answerValue as Record<string, unknown>;
      if (ans.type !== "single" || typeof ans.value !== "string") return { valid: false };
      const validValues = step.options.map((o) => o.value);
      if (!validValues.includes(ans.value)) return { valid: false };
      break;
    }

    case "multi-select": {
      if (typeof answerValue !== "object" || answerValue === null) return { valid: false };
      const ans = answerValue as Record<string, unknown>;
      if (ans.type !== "multi" || !Array.isArray(ans.values)) return { valid: false };
      const validValues = step.options.map((o) => o.value);
      const values = ans.values as string[];
      if (!values.every((v) => validValues.includes(v))) return { valid: false };
      if (values.length < (step.minSelect ?? 1)) return { valid: false };
      if (step.maxSelect && values.length > step.maxSelect) return { valid: false };
      break;
    }

    case "likert": {
      if (typeof answerValue !== "object" || answerValue === null) return { valid: false };
      const ans = answerValue as Record<string, unknown>;
      if (ans.type !== "likert" || typeof ans.value !== "number") return { valid: false };
      if (ans.value < step.min || ans.value > step.max) return { valid: false };
      break;
    }

    case "image-cards": {
      if (typeof answerValue !== "object" || answerValue === null) return { valid: false };
      const ans = answerValue as Record<string, unknown>;
      if (ans.type !== "image" || typeof ans.value !== "string") return { valid: false };
      const validValues = step.options.map((o) => o.value);
      if (!validValues.includes(ans.value)) return { valid: false };
      break;
    }

    case "text-input": {
      if (typeof answerValue !== "object" || answerValue === null) return { valid: false };
      const ans = answerValue as Record<string, unknown>;
      if (ans.type !== "text" || typeof ans.value !== "string") return { valid: false };
      const val = ans.value;
      if (step.validation?.required && val.trim() === "") return { valid: false };
      if (step.validation?.maxLength && val.length > step.validation.maxLength) return { valid: false };
      if (step.validation?.minLength && val.length < step.validation.minLength) return { valid: false };
      if (step.validation?.pattern && !new RegExp(step.validation.pattern).test(val)) return { valid: false };
      break;
    }

    case "interstitial":
    case "loading":
    case "email-capture":
      // These step types should not have answer submissions
      return { valid: false };
  }

  return { valid: true };
}
