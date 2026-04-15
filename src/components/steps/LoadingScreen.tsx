"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProgressCircle } from "@/components/ui/progress";
import type { LoadingStep, LoadingReview } from "@/engine/types";

interface LoadingScreenProps {
  step: LoadingStep;
  onComplete: () => void;
}

export function LoadingScreen({
  step,
  onComplete,
}: LoadingScreenProps) {
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const completeCalled = useRef(false);

  // Phase progression
  useEffect(() => {
    if (step.phases.length === 0) return;

    let elapsed = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 0; i < step.phases.length; i++) {
      if (i > 0) {
        const timer = setTimeout(() => {
          setCurrentPhaseIndex(i);
        }, elapsed);
        timers.push(timer);
      }
      elapsed += step.phases[i].durationMs;
    }

    return () => timers.forEach(clearTimeout);
  }, [step.phases]);

  // Progress bar animation
  useEffect(() => {
    const start = performance.now();
    let raf: number;

    const tick = () => {
      const elapsed = performance.now() - start;
      const pct = Math.min(elapsed / step.durationMs, 1);
      setProgress(pct);

      if (pct < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step.durationMs]);

  // Completion callback
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!completeCalled.current) {
        completeCalled.current = true;
        onComplete();
      }
    }, step.durationMs);

    return () => clearTimeout(timer);
  }, [step.durationMs, onComplete]);

  // Review rotation
  useEffect(() => {
    if (!step.reviews || step.reviews.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentReviewIndex((prev) => (prev + 1) % step.reviews!.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [step.reviews]);

  const currentPhase = step.phases[currentPhaseIndex];
  const currentReview: LoadingReview | undefined =
    step.reviews?.[currentReviewIndex];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center min-h-[60vh] gap-8"
    >
      <h2 className="text-xl font-bold text-center text-text-primary">
        {step.heading}
      </h2>

      {/* Progress ring */}
      <ProgressCircle
        value={Math.round(progress * 100)}
        size={140}
        strokeWidth={6}
        trackClassName="text-white/[0.08]"
        indicatorClassName="text-[#a955ff]"
      >
        <span className="text-3xl font-bold text-white">
          {Math.round(progress * 100)}%
        </span>
      </ProgressCircle>

      {/* Phase label */}
      <div className="h-8 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {currentPhase && (
            <motion.p
              key={currentPhaseIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="text-text-secondary text-sm text-center"
            >
              {currentPhase.label}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Reviews */}
      {step.reviews && step.reviews.length > 0 && (
        <div className="w-full max-w-sm min-h-[80px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {currentReview && (
              <motion.div
                key={currentReviewIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-center"
              >
                <p className="text-text-secondary text-sm italic mb-2">
                  &ldquo;{currentReview.text}&rdquo;
                </p>
                <p className="text-text-secondary text-xs">
                  <span className="text-accent">
                    {"★".repeat(currentReview.rating)}
                    {"☆".repeat(5 - currentReview.rating)}
                  </span>
                  {" "}
                  &mdash; {currentReview.author}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

    </motion.div>
  );
}
