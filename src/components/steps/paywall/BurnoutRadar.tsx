import type { QuizProfile } from "@/lib/scoring";

interface BurnoutRadarProps {
  profile: QuizProfile;
}

const CENTER_X = 100;
const CENTER_Y = 72;

const AXIS_LABELS = [
  { key: "overload", label: "Overload" },
  { key: "exhaustion", label: "Exhaustion" },
  { key: "control", label: "Control" },
  { key: "purpose", label: "Purpose" },
  { key: "focus", label: "Focus" },
  { key: "sleep", label: "Sleep" },
];

const LABEL_POSITIONS = [
  { x: 100, y: 21, anchor: "middle" as const },
  { x: 143, y: 48, anchor: "start" as const },
  { x: 139, y: 100, anchor: "start" as const },
  { x: 100, y: 128, anchor: "middle" as const },
  { x: 42, y: 100, anchor: "end" as const },
  { x: 45, y: 48, anchor: "end" as const },
];

// Outer hex vertices (max radius = 44 from center)
const OUTER_HEX: [number, number][] = [
  [100, 28], [136, 50], [136, 94], [100, 116], [64, 94], [64, 50],
];

function scoreToPoint(index: number, score: number): [number, number] {
  const maxRadius = 44; // distance from center to outer hex vertex
  const minRadius = 8;
  const r = minRadius + ((score / 100) * (maxRadius - minRadius));
  const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
  return [
    Math.round(CENTER_X + r * Math.cos(angle)),
    Math.round(CENTER_Y + r * Math.sin(angle)),
  ];
}

export function BurnoutRadar({ profile }: BurnoutRadarProps) {
  const points = AXIS_LABELS.map((_, i) => {
    const dim = profile.dimensions[i];
    return scoreToPoint(i, dim?.score ?? 50);
  });

  const polygonStr = points.map(([x, y]) => `${x},${y}`).join(" ");
  const centerScore = (profile.overallScore / 10).toFixed(1);

  // Find two highest-scoring dimensions for warning
  const sorted = [...profile.dimensions].sort((a, b) => b.score - a.score);
  const top2 = sorted.slice(0, 2);
  const warningColor = profile.overallLevel === "severe" || profile.overallLevel === "high"
    ? "#FF8855"
    : "#888899";

  return (
    <div className="mb-5 text-center">
      <div className="text-[#6B6B80] text-[10px] font-semibold tracking-[0.08em] uppercase mb-2.5 text-center">
        Your Burnout Profile
      </div>
      <svg viewBox="0 0 200 148" className="w-full block max-w-[280px] mx-auto">
        {/* grid hexagons */}
        <polygon points="100,28 136,50 136,94 100,116 64,94 64,50" stroke="#2E2E2E" strokeWidth="0.5" fill="none"/>
        <polygon points="100,46 118,57 118,79 100,90 82,79 82,57" stroke="#2E2E2E" strokeWidth="0.5" fill="none"/>
        <polygon points="100,64 109,69 109,81 100,86 91,81 91,69" stroke="#2E2E2E" strokeWidth="0.5" fill="none"/>
        {/* spokes */}
        {OUTER_HEX.map(([x, y], i) => (
          <line key={i} x1={CENTER_X} y1={CENTER_Y} x2={x} y2={y} stroke="#2E2E2E" strokeWidth="0.5"/>
        ))}
        {/* data polygon */}
        <polygon
          points={polygonStr}
          fill="rgba(169,85,255,0.2)"
          stroke="#a955ff"
          strokeWidth="1.5"
        />
        {/* data dots */}
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.5} fill="#a955ff"/>
        ))}
        {/* labels */}
        {AXIS_LABELS.map((axis, i) => {
          const pos = LABEL_POSITIONS[i];
          const dim = profile.dimensions[i];
          const isHigh = dim && (dim.level === "high" || dim.level === "severe");
          return (
            <text
              key={axis.key}
              x={pos.x}
              y={pos.y}
              textAnchor={pos.anchor}
              fill={isHigh ? "#FF8855" : "#888899"}
              fontSize={i < 2 ? "8" : "7.5"}
              fontWeight={isHigh ? "700" : "400"}
            >
              {axis.label}
            </text>
          );
        })}
        {/* center score */}
        <text x={CENTER_X} y={CENTER_Y} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="14" fontWeight="800">
          {centerScore}
        </text>
      </svg>
      <p className={`text-[10px] mt-1 text-center flex items-center justify-center gap-1`} style={{ color: warningColor }}>
        <svg width="11" height="10" viewBox="0 0 12 11" className="shrink-0">
          <path d="M6 1L11 10H1L6 1Z" fill="none" stroke={warningColor} strokeWidth="1.2" strokeLinejoin="round"/>
          <line x1="6" y1="4.5" x2="6" y2="7.5" stroke={warningColor} strokeWidth="1.2" strokeLinecap="round"/>
          <circle cx="6" cy="9.2" r="0.7" fill={warningColor}/>
        </svg>
        {top2[0]?.label} &amp; {top2[1]?.label} are critical
      </p>
    </div>
  );
}
