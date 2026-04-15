"use client";

import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";


interface QuizHeaderProps {
  onBack?: () => void;
  questionCounter?: string;
}

export function QuizHeader({ onBack, questionCounter }: QuizHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#110B1A]/80 backdrop-blur-md flex items-center justify-between h-14 px-1 lg:px-6">
      {onBack ? (
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="w-12 h-12 flex items-center justify-center -ml-2 lg:-ml-4 rounded-full text-text-secondary hover:text-text-primary transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="h-7 w-7" />
        </motion.button>
      ) : (
        <div className="w-12" />
      )}
      {/* plain img avoids Next.js Image aspect-ratio warning (Tailwind v4 preflight sets height:auto) */}
      <img
        src="/images/logo-calligraphy.svg"
        alt=""
        width={35}
        height={32}
        className="opacity-60"
        style={{ width: "35px", height: "32px" }}
      />
      {questionCounter ? (
        <span className="text-sm font-medium text-text-secondary">
          {questionCounter}
        </span>
      ) : (
        <div className="w-12" />
      )}
    </header>
  );
}
