"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What do I get?",
    a: "A personalized recovery plan with daily exercises, check-ins, and progress tracking — all based on your quiz results.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel with one click from your account settings. No hidden fees, no questions asked.",
  },
  {
    q: "How does the plan work?",
    a: "You'll get daily micro-exercises (5-10 minutes), weekly check-ins, and a progress dashboard. The plan adapts to your feedback.",
  },
  {
    q: "Is my data safe?",
    a: "Your data is encrypted and never shared with third parties. We comply with GDPR and use industry-standard security.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState(-1);

  return (
    <div className="mb-10">
      <h2 className="text-base font-bold mb-3">Questions?</h2>
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        const buttonId = `faq-btn-${i}`;
        const panelId = `faq-panel-${i}`;
        return (
          <div
            key={faq.q}
            className="border border-white/6 rounded-xl mb-2 overflow-hidden"
          >
            <button
              id={buttonId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="w-full flex justify-between items-center px-4 py-3.5 text-[13px] font-semibold text-left hover:bg-white/[0.02] transition-colors"
            >
              <span>{faq.q}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#6B6B80] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-4 pb-3.5 text-xs text-[#6B6B80] leading-relaxed"
            >
              {faq.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
