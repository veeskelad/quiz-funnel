"use client";

import dynamic from "next/dynamic";
import type { Step, Answer } from "./types";

// Static — small, used in every quiz
import { SingleSelect } from "@/components/steps/SingleSelect";
import { Interstitial } from "@/components/steps/Interstitial";

// Dynamic — heavier components, lazy loaded
const MultiSelect = dynamic(() => import("@/components/steps/MultiSelect").then(m => ({ default: m.MultiSelect })));
const LikertScale = dynamic(() => import("@/components/steps/LikertScale").then(m => ({ default: m.LikertScale })));
const ImageCards = dynamic(() => import("@/components/steps/ImageCards").then(m => ({ default: m.ImageCards })));
const TextInput = dynamic(() => import("@/components/steps/TextInput").then(m => ({ default: m.TextInput })));
const LoadingScreen = dynamic(() => import("@/components/steps/LoadingScreen").then(m => ({ default: m.LoadingScreen })));
const EmailCapture = dynamic(() => import("@/components/steps/EmailCapture").then(m => ({ default: m.EmailCapture })));
const Paywall = dynamic(() => import("@/components/steps/Paywall").then(m => ({ default: m.Paywall })));

interface StepRouterProps {
  step: Step;
  currentAnswer?: Answer;
  answers: Record<string, Answer>;
  onAnswer: (stepId: string, answer: Answer) => void;
  onContinue: () => void;
  sessionId: string | null;
  quizSlug: string;
  accessToken: string | null;
}

export function StepRouter({
  step,
  currentAnswer,
  answers,
  onAnswer,
  onContinue,
  sessionId,
  quizSlug,
  accessToken,
}: StepRouterProps) {
  switch (step.type) {
    case "single-select":
      return (
        <SingleSelect
          step={step}
          currentAnswer={currentAnswer}
          onAnswer={onAnswer}
        />
      );
    case "multi-select":
      return (
        <MultiSelect
          step={step}
          currentAnswer={currentAnswer}
          onAnswer={onAnswer}
          onContinue={onContinue}
        />
      );
    case "likert":
      return (
        <LikertScale
          step={step}
          currentAnswer={currentAnswer}
          onAnswer={onAnswer}
        />
      );
    case "image-cards":
      return (
        <ImageCards
          step={step}
          currentAnswer={currentAnswer}
          onAnswer={onAnswer}
        />
      );
    case "text-input":
      return (
        <TextInput
          step={step}
          currentAnswer={currentAnswer}
          onAnswer={onAnswer}
          onContinue={onContinue}
        />
      );
    case "interstitial":
      return <Interstitial step={step} onContinue={onContinue} />;
    case "loading":
      return <LoadingScreen step={step} onComplete={onContinue} />;
    case "email-capture":
      return (
        <EmailCapture
          step={step}
          answers={answers}
          sessionId={sessionId}
          quizSlug={quizSlug}
          accessToken={accessToken}
          onAnswer={onAnswer}
          onContinue={onContinue}
        />
      );
    case "paywall":
      return (
        <Paywall
          step={step}
          answers={answers}
          onContinue={onContinue}
          sessionId={sessionId}
          accessToken={accessToken}
        />
      );
    default: {
      const _exhaustive: never = step;
      return <div className="text-center text-text-secondary">Unknown step type</div>;
    }
  }
}
