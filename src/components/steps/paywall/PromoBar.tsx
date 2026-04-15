"use client";

import { useState } from "react";

interface PromoBarProps {
  code: string;
  timeLeft: string;
  urgent: boolean;
}

export function PromoBar({ code, timeLeft }: PromoBarProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex items-center gap-3 border border-dashed border-[rgba(169,85,255,0.3)] rounded-xl px-4 py-3 mb-7 bg-[rgba(169,85,255,0.04)]">
      <span className="text-xs text-[#6B6B80] shrink-0">Your code</span>
      <div className="flex-1 flex flex-col items-center">
        <button
          onClick={handleCopy}
          className="w-full border border-dashed border-[rgba(234,81,255,0.4)] rounded-lg py-1.5 px-3 bg-[rgba(234,81,255,0.06)] active:opacity-70 transition-opacity cursor-pointer"
          aria-label="Copy promo code"
        >
          <span className="text-base font-extrabold text-[#ea51ff] tracking-wider">
            {copied ? "Copied!" : code}
          </span>
        </button>
        <span className="text-[10px] text-[#6B6B80] mt-1">tap to copy</span>
      </div>
      <div className="text-right shrink-0">
        <div className="text-xs text-[#FF8855] font-semibold">expires</div>
        <div
          className="text-[15px] font-extrabold text-[#FF8855]"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {timeLeft}
        </div>
      </div>
    </div>
  );
}
