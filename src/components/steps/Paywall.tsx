"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import type { PaywallStep, Answer, TextAnswer } from "@/engine/types";
import { computeProfile, type QuizSlug } from "@/lib/scoring";
import { TimerBar } from "./paywall/TimerBar";
import { PromoBar } from "./paywall/PromoBar";
import { MetricCards } from "./paywall/MetricCards";
import { PlanCards } from "./paywall/PlanCards";
import { BurnoutRadar } from "./paywall/BurnoutRadar";
import { BreakupTrajectory } from "./paywall/BreakupTrajectory";
import { ConfidenceProgress } from "./paywall/ConfidenceProgress";
import { WhatYouGet } from "./paywall/WhatYouGet";
import { SocialProof } from "./paywall/SocialProof";
import { Guarantee } from "./paywall/Guarantee";
import { FAQ } from "./paywall/FAQ";
import { trackEvent } from "@/lib/analytics";

interface PaywallProps {
  step: PaywallStep;
  answers: Record<string, Answer>;
  onContinue: () => void;
  sessionId?: string | null;
  accessToken?: string | null;
}

function getNameFromAnswers(
  answers: Record<string, Answer>,
  nameKey?: string,
): string {
  const keys = nameKey
    ? [nameKey]
    : ["name_capture", "b-ex-name", "ex_name"];

  for (const key of keys) {
    const a = answers[key];
    if (a && a.type === "text") {
      const val = (a as TextAnswer).value.trim();
      if (val) return val.toUpperCase();
    }
  }

  // Fallback: first text answer in any key
  for (const a of Object.values(answers)) {
    if (a && a.type === "text") {
      const val = (a as TextAnswer).value.trim();
      if (val) return val.toUpperCase();
    }
  }

  return "PLAN";
}

const PROMO_DIGITS_KEY = "promo_digits";

function getStableDigits(): string {
  if (typeof window === "undefined") return "0000";
  const stored = sessionStorage.getItem(PROMO_DIGITS_KEY);
  if (stored) return stored;
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  sessionStorage.setItem(PROMO_DIGITS_KEY, digits);
  return digits;
}

function generatePromoCode(name: string): string {
  const digits = getStableDigits();
  return `${name}_${digits}`;
}

export function Paywall({ step, answers, onContinue, sessionId, accessToken }: PaywallProps) {
  const pricingRef = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(10 * 60);

  useEffect(() => {
    trackEvent("paywall_viewed", sessionId ?? null, accessToken ?? null);
  }, [sessionId, accessToken]);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const timeLeft = `${mm}:${ss}`;
  const urgent = seconds < 120;

  const name = getNameFromAnswers(answers, step.nameKey);
  const promoCode = generatePromoCode(name);

  const slugMap: Record<string, QuizSlug> = {
    radar: "burnout",
    trajectory: "breakup",
    progress: "confidence",
  };
  const profile = useMemo(
    () => computeProfile(answers, slugMap[step.chartType]),
    [answers, step.chartType],
  );

  const scrollToPricing = useCallback(() => {
    pricingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    trackEvent("paywall_pricing_scrolled", sessionId ?? null, accessToken ?? null);
  }, [sessionId, accessToken]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-dvh"
    >
      <TimerBar timeLeft={timeLeft} urgent={urgent} onGetPlan={scrollToPricing} />

      <div className="w-full max-w-[480px] mx-auto px-4">
        {/* Hero */}
        <div className="pt-7 pb-5 text-center">
          <span className="inline-block bg-[#a955ff]/12 text-[#a955ff] text-[10px] font-bold tracking-[0.08em] px-3.5 py-1 rounded-full mb-3 uppercase">
            {step.badge}
          </span>
          <h1 className="text-white text-2xl font-extrabold leading-tight mb-1.5">
            {step.heading}
          </h1>
          {step.subtitle && (
            <p className="text-[#6B6B80] text-sm">{step.subtitle}</p>
          )}
        </div>

        {/* Chart */}
        {step.chartType === "radar" && <BurnoutRadar profile={profile} />}
        {step.chartType === "trajectory" && <BreakupTrajectory profile={profile} />}
        {step.chartType === "progress" && <ConfidenceProgress profile={profile} />}

        {/* Metrics */}
        <MetricCards metrics={profile.metrics} />

        {/* Promo code */}
        <PromoBar code={promoCode} timeLeft={timeLeft} urgent={urgent} />

        {/* What You Get */}
        <WhatYouGet chartType={step.chartType} />

        {/* Social Proof */}
        <SocialProof />

        {/* Pricing */}
        <div ref={pricingRef}>
          <PlanCards sessionId={sessionId} />
        </div>

        {/* Guarantee */}
        <Guarantee />

        {/* CTA */}
        <div className="mb-4">
          <button
            onClick={() => {
              trackEvent("paywall_cta_clicked", sessionId ?? null, accessToken ?? null);
              onContinue();
            }}
            className="w-full py-4 rounded-xl text-white text-base font-bold gradient-fill active:opacity-80 transition-opacity"
          >
            Get My Plan
          </button>
          <p className="text-center text-[#6B6B80] text-[11px] mt-2">
            Join 12,847 others who recovered
          </p>
        </div>

        {/* FAQ */}
        <FAQ />
      </div>
    </motion.div>
  );
}
