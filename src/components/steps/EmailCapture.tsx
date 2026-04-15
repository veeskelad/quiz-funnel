"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import type { EmailCaptureStep, Answer, TextAnswer } from "@/engine/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import posthog from "posthog-js";

interface EmailCaptureProps {
  step: EmailCaptureStep;
  answers: Record<string, Answer>;
  sessionId: string | null;
  quizSlug: string;
  accessToken: string | null;
  onAnswer: (stepId: string, answer: Answer) => void;
  onContinue: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function submitEmail(
  sessionId: string,
  email: string,
  quizSlug: string,
  accessToken: string,
  retries = 2,
): Promise<void> {
  let lastError: Error | null = null;
  const delays = [1000, 3000];

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch("/api/quiz/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          email,
          quiz_slug: quizSlug,
          access_token: accessToken,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          (body as { error?: string }).error || `Server error ${res.status}`,
        );
      }

      return;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
    }
  }

  throw lastError;
}

export function EmailCapture({
  step,
  answers,
  sessionId,
  quizSlug,
  accessToken,
  onAnswer,
  onContinue,
}: EmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  const heading = step.heading.replace(/\{name\}/g, () => {
    const nameAnswer = answers["ex_name"] || answers["b-ex-name"] || answers["name_capture"];
    if (nameAnswer && nameAnswer.type === "text") {
      return (nameAnswer as TextAnswer).value;
    }
    return "";
  });

  const isValidEmail = EMAIL_REGEX.test(email);
  const sessionReady = !!sessionId && !!accessToken;

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    setError("");

    if (!isValidEmail) {
      setError("Please enter a valid email address");
      return;
    }

    if (!sessionId || !accessToken) {
      setError("Connection issue. Please refresh the page and try again.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      await submitEmail(sessionId, email, quizSlug, accessToken);
      posthog.identify(email, { email });
      trackEvent("email_captured", sessionId, accessToken, { quiz_slug: quizSlug });
      onAnswer(step.id, { type: "text", value: email });
      onContinue();
    } catch (err) {
      const message =
        err instanceof Error && /40[0-9]|Server error/i.test(err.message)
          ? "Unable to save your email right now. Please try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Try again.";
      posthog.capture("email_submit_failed", {
        quiz_slug: quizSlug,
        error_message: err instanceof Error ? err.message : "unknown",
      });
      setError(message);
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6"
    >
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2 text-text-primary">{heading}</h2>
        {step.subtitle && (
          <p className="text-text-secondary text-sm">{step.subtitle}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Input
          id={`input-${step.id}`}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder={step.placeholder}
          aria-label={step.heading}
          aria-required
          aria-invalid={!!error}
          aria-describedby={error ? `error-${step.id}` : undefined}
          onKeyDown={(e) => {
            if (e.key === "Enter" && isValidEmail && !loading) {
              handleSubmit();
            }
          }}
        />
        <div className="min-h-[20px]">
          {error && (
            <motion.p
              id={`error-${step.id}`}
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-sm"
            >
              {error}
            </motion.p>
          )}
        </div>
      </div>

      <Button
        disabled={!isValidEmail || loading}
        onClick={handleSubmit}
      >
        {loading ? "Sending..." : step.buttonText}
      </Button>

      {step.privacyText && (
        <p className="text-xs text-text-secondary text-center">
          {step.privacyText}
        </p>
      )}

      {!sessionReady && !loading && (
        <p className="text-text-secondary text-sm text-center">
          Having trouble connecting.{" "}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-accent underline"
          >
            Refresh page
          </button>
        </p>
      )}
    </motion.div>
  );
}
