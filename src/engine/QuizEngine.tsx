"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  QuizConfig,
  Step,
  Answer,
  BranchRule,
  QuizRuntimeState,
} from "./types";
import { QuizStatus } from "./types";
import { StepRouter } from "./StepRouter";
import { StepErrorBoundary } from "@/components/StepErrorBoundary";
import { StepTransition } from "@/components/StepTransition";
import { QuizHeader } from "@/components/QuizHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { saveAnswers, loadAnswers, saveSession, loadSession, saveToken, loadToken, clearQuizStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/analytics";

interface QuizEngineProps {
  config: QuizConfig;
}

const AUTO_ADVANCE_TYPES = new Set(["single-select", "likert", "image-cards"]);
const AUTO_ADVANCE_DELAY = 300;

async function sendAnswerToServer(
  sessionId: string,
  accessToken: string | null,
  stepId: string,
  answer: Answer,
  stepType?: string
) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch("/api/quiz/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          step_id: stepId,
          step_type: stepType,
          answer_value: answer,
          access_token: accessToken,
        }),
      });
      if (res.ok) return;
      if (res.status === 409) {
        // Session completed — answers already saved, this is expected
        return;
      }
      if (res.status >= 400 && res.status < 500) {
        console.warn(`[quiz] Answer save failed: ${res.status} for step ${stepId}`);
        return;
      }
    } catch {
      // network error — retry
    }
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt)));
    }
  }
}

export function QuizEngine({ config }: QuizEngineProps) {
  const router = useRouter();
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAdvancingRef = useRef(false);

  const [state, setState] = useState<QuizRuntimeState>(() => {
    if (typeof window === "undefined") {
      return {
        status: QuizStatus.ACTIVE,
        currentStepIndex: 0,
        answers: {},
        sessionId: null,
        direction: 1,
      };
    }

    const params = new URLSearchParams(window.location.search);
    const urlSessionId = params.get("sessionId");

    if (urlSessionId) {
      // Explicitly shared link — restore previous session and position
      return {
        status: QuizStatus.ACTIVE,
        currentStepIndex: 0,
        answers: loadAnswers(config.slug) ?? {},
        sessionId: loadSession(config.slug),
        direction: 1,
      };
    }

    // Plain quiz URL — always start fresh
    clearQuizStorage(config.slug);
    return {
      status: QuizStatus.ACTIVE,
      currentStepIndex: 0,
      answers: {},
      sessionId: null,
      direction: 1,
    };
  });

  const sessionIdRef = useRef<string | null>(state.sessionId);
  const savedToken = typeof window !== "undefined" ? loadToken(config.slug) : null;
  const accessTokenRef = useRef<string | null>(savedToken);
  const [accessToken, setAccessToken] = useState<string | null>(savedToken);

  const pendingAnswersRef = useRef<Array<{stepId: string; answer: Answer; stepType?: string}>>([]);

  useEffect(() => { sessionIdRef.current = state.sessionId; }, [state.sessionId]);

  // Restore position based on saved answers
  useEffect(() => {
    if (Object.keys(state.answers).length > 0 && state.currentStepIndex === 0) {
      const lastAnsweredIndex = findLastAnsweredIndex(config.steps, state.answers);
      if (lastAnsweredIndex >= 0) {
        setState((prev) => ({
          ...prev,
          currentStepIndex: Math.min(lastAnsweredIndex + 1, config.steps.length - 1),
        }));
      }
    }
    // Run once on mount
  }, []);

  // Create session on first load (with retry)
  useEffect(() => {
    if (state.sessionId) return;
    let attempt = 0;
    const createSession = () => {
      if (sessionIdRef.current) return;
      fetch(`/api/quiz/session${window.location.search}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quiz_slug: config.slug }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Session creation failed");
          return res.json();
        })
        .then((data: { id: string; access_token: string }) => {
          setState((prev) => ({ ...prev, sessionId: data.id }));
          saveSession(config.slug, data.id);
          saveToken(config.slug, data.access_token);
          accessTokenRef.current = data.access_token;
          setAccessToken(data.access_token);
          trackEvent("quiz_started", data.id, data.access_token, { quiz_slug: config.slug });
        })
        .catch((err) => {
          attempt++;
          if (attempt < 3) {
            setTimeout(createSession, 2000 * attempt);
          } else {
            console.warn("Session creation failed after 3 attempts:", err);
          }
        });
    };
    createSession();
  }, []);

  // Flush pending answers when session becomes available
  useEffect(() => {
    if (!state.sessionId || pendingAnswersRef.current.length === 0) return;
    const pending = [...pendingAnswersRef.current];
    pendingAnswersRef.current = [];
    pending.forEach(({ stepId, answer, stepType }) => {
      sendAnswerToServer(state.sessionId!, accessTokenRef.current, stepId, answer, stepType);
    });
  }, [state.sessionId]);

  // Persist answers on change
  useEffect(() => {
    saveAnswers(config.slug, state.answers);
  }, [config.slug, state.answers]);

  // Timer cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    };
  }, []);

  // Track step views
  useEffect(() => {
    const step = config.steps[state.currentStepIndex];
    if (step) {
      trackEvent("step_viewed", sessionIdRef.current, accessTokenRef.current, {
        quiz_slug: config.slug,
        step_id: step.id,
        step_type: step.type,
        step_index: state.currentStepIndex,
      });
    }
  }, [state.currentStepIndex, config.slug, config.steps]);

  // Re-emit step_viewed for current step once session is created.
  // The initial step_viewed fires before sessionId is available, so the
  // Supabase write is skipped. When session arrives, we emit once.
  const firstStepTrackedRef = useRef(false);
  useEffect(() => {
    if (!state.sessionId || !accessTokenRef.current || firstStepTrackedRef.current) return;
    firstStepTrackedRef.current = true;
    const step = config.steps[state.currentStepIndex];
    if (step) {
      trackEvent("step_viewed", state.sessionId, accessTokenRef.current, {
        quiz_slug: config.slug,
        step_id: step.id,
        step_type: step.type,
        step_index: state.currentStepIndex,
      });
    }
  }, [state.sessionId]);

  const currentStep = getVisibleStep(config.steps, state.currentStepIndex, state.answers);
  const visibleSteps = getVisibleSteps(config.steps, state.answers);

  const progressPercent = calculateProgress(
    visibleSteps,
    state.currentStepIndex,
    config.settings.progressStepTypes
  );
  const showProgress = currentStep
    ? config.settings.showProgressOn.includes(currentStep.type)
    : false;
  const showBack = currentStep
    ? !(config.settings.hideBackOn as string[]).includes(currentStep.type) &&
      !(config.settings.hideBackOn as string[]).includes(currentStep.id) &&
      state.currentStepIndex > 0
    : false;

  const questionCounter = (() => {
    const questionSteps = visibleSteps.filter((s) =>
      config.settings.progressStepTypes.includes(s.type)
    );
    const currentQuestionIndex = visibleSteps
      .slice(0, state.currentStepIndex + 1)
      .filter((s) => config.settings.progressStepTypes.includes(s.type)).length;
    if (questionSteps.length === 0 || currentQuestionIndex === 0) return undefined;
    return `${currentQuestionIndex} of ${questionSteps.length}`;
  })();

  const goForward = useCallback(() => {
    setState((prev) => {
      const nextIndex = prev.currentStepIndex + 1;
      if (nextIndex >= config.steps.length) {
        clearQuizStorage(config.slug);
        return { ...prev, status: QuizStatus.COMPLETE };
      }
      return { ...prev, currentStepIndex: nextIndex, direction: 1 };
    });
  }, [config.steps.length, config.slug]);

  useEffect(() => {
    if (state.status === QuizStatus.COMPLETE) {
      trackEvent("quiz_completed", sessionIdRef.current, accessTokenRef.current, {
        quiz_slug: config.slug,
        steps_count: config.steps.length,
      });
      router.push(`/quiz/${config.slug}/result?s=${sessionIdRef.current}`);
    }
  }, [state.status, config.slug, config.steps.length, router]);

  const goBack = useCallback(() => {
    isAdvancingRef.current = false;
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    setState((prev) => ({
      ...prev,
      currentStepIndex: Math.max(0, prev.currentStepIndex - 1),
      direction: -1,
    }));
  }, []);

  const handleAnswer = useCallback(
    (stepId: string, answer: Answer) => {
      setState((prev) => ({
        ...prev,
        answers: { ...prev.answers, [stepId]: answer },
      }));

      // Track answer event
      trackEvent("answer_submitted", sessionIdRef.current, accessTokenRef.current, {
        quiz_slug: config.slug,
        step_id: stepId,
        step_type: currentStep?.type ?? "unknown",
      });

      // Send to server or queue
      if (sessionIdRef.current) {
        sendAnswerToServer(sessionIdRef.current, accessTokenRef.current, stepId, answer, currentStep?.type);
      } else {
        pendingAnswersRef.current.push({ stepId, answer, stepType: currentStep?.type });
      }

      // Auto-advance for single-select, likert, image-cards
      if (currentStep && AUTO_ADVANCE_TYPES.has(currentStep.type)) {
        if (isAdvancingRef.current) return; // already scheduled
        if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
        isAdvancingRef.current = true;
        autoAdvanceTimer.current = setTimeout(() => {
          goForward();
          setTimeout(() => { isAdvancingRef.current = false; }, 300);
        }, AUTO_ADVANCE_DELAY);
      }
    },
    [currentStep, goForward]
  );

  const handleContinue = useCallback(() => {
    goForward();
  }, [goForward]);

  if (!currentStep) return null;

  const isPaywall = currentStep.type === "paywall";

  return (
    <>
      {!isPaywall && (
        <QuizHeader onBack={showBack ? goBack : undefined} questionCounter={questionCounter} />
      )}
      {showProgress && <ProgressBar value={progressPercent} />}
      <div className={isPaywall ? "min-h-dvh flex flex-col" : "quiz-shell min-h-dvh flex flex-col pb-8"}>
        <div className={isPaywall ? "flex-1 flex flex-col" : "flex-1 flex flex-col justify-center py-6"}>
          <StepTransition stepKey={currentStep.id} direction={state.direction}>
            <StepErrorBoundary>
              <StepRouter
                step={currentStep}
                currentAnswer={state.answers[currentStep.id]}
                answers={state.answers}
                onAnswer={handleAnswer}
                onContinue={handleContinue}
                sessionId={state.sessionId}
                quizSlug={config.slug}
                accessToken={accessToken}
              />
            </StepErrorBoundary>
          </StepTransition>
        </div>
      </div>
    </>
  );
}

// ── Helpers ──

function findLastAnsweredIndex(steps: Step[], answers: Record<string, Answer>): number {
  for (let i = steps.length - 1; i >= 0; i--) {
    if (answers[steps[i].id]) return i;
  }
  return -1;
}

export function evaluateBranch(
  rules: BranchRule[] | undefined,
  answers: Record<string, Answer>
): string | null {
  if (!rules) return null;
  for (const rule of rules) {
    const answer = answers[rule.if.stepId];
    if (!answer) continue;
    const answerValue = "value" in answer ? answer.value : "values" in answer ? answer.values : null;
    if (answerValue === null) continue;

    switch (rule.if.op) {
      case "eq":
        if (answerValue === rule.if.value) return rule.goto;
        break;
      case "in":
        if (Array.isArray(rule.if.value) && rule.if.value.includes(String(answerValue))) return rule.goto;
        if (Array.isArray(answerValue) && answerValue.includes(String(rule.if.value))) return rule.goto;
        break;
      case "gt":
        if (typeof answerValue === "number" && answerValue > Number(rule.if.value)) return rule.goto;
        break;
      case "lt":
        if (typeof answerValue === "number" && answerValue < Number(rule.if.value)) return rule.goto;
        break;
    }
  }
  return null;
}

function getVisibleStep(
  steps: Step[],
  index: number,
  _answers: Record<string, Answer>
): Step | null {
  if (index < steps.length) return steps[index];
  return null;
}

function getVisibleSteps(
  steps: Step[],
  _answers: Record<string, Answer>
): Step[] {
  // For v1, return all steps. Branching skip implemented when needed.
  return steps;
}

function calculateProgress(
  visibleSteps: Step[],
  currentIndex: number,
  progressTypes: string[]
): number {
  const questionSteps = visibleSteps.filter((s) => progressTypes.includes(s.type));
  const currentStepInQuestions = visibleSteps
    .slice(0, currentIndex)
    .filter((s) => progressTypes.includes(s.type)).length;

  if (questionSteps.length === 0) return 0;
  return Math.round((currentStepInQuestions / questionSteps.length) * 100);
}
