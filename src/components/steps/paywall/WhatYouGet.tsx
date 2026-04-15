import { Sun, Moon, CheckCircle, Heart } from "lucide-react";

const burnoutBenefits = [
  { Icon: Sun, title: "Reduce burnout symptoms in 2 weeks", desc: "Targeted exercises based on your Overload score" },
  { Icon: Moon, title: "Sleep 2 hours longer per night", desc: "Evening wind-down routine tailored to your patterns" },
  { Icon: CheckCircle, title: "Regain focus and productivity", desc: "Daily micro-habits designed for your schedule" },
  { Icon: Heart, title: "Reconnect with what matters", desc: "Values alignment exercises for lasting change" },
];

const breakupBenefits = [
  { Icon: Heart, title: "Understand what went wrong", desc: "Clear analysis of your relationship dynamics" },
  { Icon: CheckCircle, title: "Build a reconnection strategy", desc: "Step-by-step plan tailored to your situation" },
  { Icon: Sun, title: "Regain confidence and clarity", desc: "Daily exercises to rebuild emotional strength" },
  { Icon: Moon, title: "Know exactly when to reach out", desc: "Timing guide based on your breakup timeline" },
];

const confidenceBenefits = [
  { Icon: Sun, title: "Build real confidence with women", desc: "Structured daily practice that compounds over time" },
  { Icon: CheckCircle, title: "Feel in control in every situation", desc: "State management techniques for high-pressure moments" },
  { Icon: Heart, title: "Stronger physical performance", desc: "Progressive training adapted to your level" },
  { Icon: Moon, title: "Lasting results in 4-8 weeks", desc: "Science-based program with proven methodology" },
];

const benefitsByQuiz: Record<string, typeof burnoutBenefits> = {
  radar: burnoutBenefits,
  trajectory: breakupBenefits,
  progress: confidenceBenefits,
};

interface WhatYouGetProps {
  chartType: string;
}

export function WhatYouGet({ chartType }: WhatYouGetProps) {
  const benefits = benefitsByQuiz[chartType] ?? burnoutBenefits;

  return (
    <div className="mb-7">
      <h2 className="text-lg font-bold mb-4 text-center">What&apos;s In Your Plan</h2>
      {benefits.map((b) => (
        <div key={b.title} className="flex items-start gap-3 py-3 border-b border-white/4 last:border-b-0">
          <div className="w-9 h-9 rounded-[10px] bg-[rgba(169,85,255,0.1)] flex items-center justify-center shrink-0">
            <b.Icon className="w-[18px] h-[18px] text-[#a955ff]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-0.5">{b.title}</h3>
            <p className="text-xs text-[#6B6B80] leading-snug">{b.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
