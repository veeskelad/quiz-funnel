import type { QuizProfile } from "@/lib/scoring";

interface ConfidenceProgressProps {
  profile: QuizProfile;
}

export function ConfidenceProgress({ profile }: ConfidenceProgressProps) {
  // Start width depends on overallScore: worse → narrower first bar
  // Range: 20px (severe) to 60px (mild)
  const startWidth = Math.round(60 - (profile.overallScore / 100) * 40);

  // Growth curve from start to max (163)
  const maxWidth = 163;
  const steps = [0.0, 0.3, 0.55, 0.78, 1.0];
  const widths = steps.map((t) =>
    Math.round(startWidth + t * (maxWidth - startWidth)),
  );

  const levelLabel = profile.metrics[0]?.value?.toLowerCase() ?? "beginner";

  const rows = [
    { label: "Now", width: widths[0], fill: "#3E3E4E", gradient: false, opacity: 1 },
    { label: "Week 2", width: widths[1], fill: "", gradient: true, opacity: 0.5 },
    { label: "Week 4", width: widths[2], fill: "", gradient: true, opacity: 0.7 },
    { label: "Week 8", width: widths[3], fill: "", gradient: true, opacity: 0.85 },
    { label: "Week 12", width: widths[4], fill: "", gradient: true, opacity: 1 },
  ];

  return (
    <div className="mb-5 text-center">
      <div className="text-[#6B6B80] text-[10px] font-semibold tracking-[0.08em] uppercase mb-2.5 text-center">
        Projected Confidence Growth
      </div>
      <svg viewBox="0 0 220 130" className="w-full block">
        <defs>
          <linearGradient id="bg3" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a955ff"/>
            <stop offset="100%" stopColor="#ea51ff"/>
          </linearGradient>
          <linearGradient id="bg3dim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a955ff" stopOpacity="0.45"/>
            <stop offset="100%" stopColor="#ea51ff" stopOpacity="0.45"/>
          </linearGradient>
        </defs>
        {rows.map((row, i) => {
          const y = 17 + i * 24;
          const cy = y + 5.5;
          return (
            <g key={row.label}>
              <text x="40" y={cy} textAnchor="end" dominantBaseline="central" fill="#666677" fontSize="7">{row.label}</text>
              <rect x="44" y={y} width="172" height="11" rx="4" fill="#2E2E2E"/>
              <rect
                x="44" y={y} width={row.width} height="11" rx="4"
                fill={row.gradient ? (row.opacity! >= 0.85 ? "url(#bg3)" : "url(#bg3dim)") : row.fill}
                opacity={row.gradient ? row.opacity : 1}
              />
            </g>
          );
        })}
      </svg>
      <p className="text-[#888899] text-[10px] mt-1 text-center">
        Based on your {levelLabel} level baseline
      </p>
    </div>
  );
}
