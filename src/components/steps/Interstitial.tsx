"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { InterstitialStep } from "@/engine/types";
import { Button } from "@/components/ui/button";

interface InterstitialProps {
  step: InterstitialStep;
  onContinue: () => void;
}

function parseSocialProofBody(body: string) {
  const match = body.match(/^[""\u201C](.+?)[""\u201D]\s*[—–-]\s*(.+)$/s);
  if (match) return { quote: match[1], author: match[2] };
  return null;
}

const slideVariants = {
  enter: { x: 80, opacity: 0 },
  center: { x: 0, opacity: 1 },
  exit: { x: -80, opacity: 0 },
};

function ReviewCard({ text, author }: { text: string; author: string }) {
  return (
    <div className="border border-white/6 rounded-2xl p-5 w-full max-w-sm">
      <div className="text-[13px] text-[#FFD700] tracking-widest mb-2">★★★★★</div>
      <p className="text-[14px] text-[#ccc] leading-relaxed italic mb-3">
        &ldquo;{text}&rdquo;
      </p>
      <div className="text-xs text-[#6B6B80]">— {author}</div>
    </div>
  );
}

export function Interstitial({ step, onContinue }: InterstitialProps) {
  const isSocialProof = step.variant === "social-proof";
  const hasReviews = isSocialProof && step.reviews && step.reviews.length > 1;
  const singleReview = isSocialProof && !hasReviews ? parseSocialProofBody(step.body) : null;

  const [currentReview, setCurrentReview] = useState(0);

  useEffect(() => {
    if (!hasReviews) return;
    const timer = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % step.reviews!.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [hasReviews, step.reviews]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center min-h-[60vh]"
    >
      <h2 className="text-2xl font-bold text-center mb-4 text-text-primary">
        {step.heading}
      </h2>

      {hasReviews ? (
        <div className="relative w-full max-w-sm mb-8 min-h-[140px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentReview}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeInOut" }}
            >
              <ReviewCard
                text={step.reviews![currentReview].text}
                author={step.reviews![currentReview].author}
              />
            </motion.div>
          </AnimatePresence>
          {/* Dots */}
          <div className="flex justify-center gap-1.5 mt-3">
            {step.reviews!.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentReview(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  i === currentReview
                    ? "bg-white/80 w-3"
                    : "bg-white/20"
                }`}
                aria-label={`Review ${i + 1}`}
              />
            ))}
          </div>
        </div>
      ) : isSocialProof && singleReview ? (
        <div className="border border-white/6 rounded-2xl p-5 mb-8 w-full max-w-sm">
          <div className="text-[13px] text-[#FFD700] tracking-widest mb-2">★★★★★</div>
          <p className="text-[14px] text-[#ccc] leading-relaxed italic mb-3">
            &ldquo;{singleReview.quote}&rdquo;
          </p>
          <div className="text-xs text-[#6B6B80]">— {singleReview.author}</div>
        </div>
      ) : (
        <p className="text-text-secondary text-center mb-8 whitespace-pre-line">
          {step.body}
        </p>
      )}

      {step.image && (
        <div className="mb-8">
          <Image
            src={step.image}
            alt=""
            width={280}
            height={280}
            className="rounded-[20px] max-w-[280px] mx-auto"
          />
        </div>
      )}

      {step.expertName && (
        <div className="bg-surface rounded-[20px] p-6 mb-8 w-full max-w-sm text-center">
          <p className="font-bold text-text-primary">{step.expertName}</p>
          {step.expertTitle && (
            <p className="text-text-secondary text-sm">{step.expertTitle}</p>
          )}
        </div>
      )}

      <div className="w-full">
        <Button onClick={onContinue}>
          {step.buttonText || "Continue"}
        </Button>
      </div>
    </motion.div>
  );
}
