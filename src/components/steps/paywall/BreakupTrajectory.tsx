import type { QuizProfile } from "@/lib/scoring";

interface BreakupTrajectoryProps {
  profile: QuizProfile;
}

export function BreakupTrajectory({ profile }: BreakupTrajectoryProps) {
  // Start Y: higher overallScore → start lower (deeper problem)
  // Range: 155 (mild) to 172 (severe)
  const startY = Math.round(155 + (profile.overallScore / 100) * 17);

  // End Y stays fixed at 38 (aspirational goal)
  // Mid-points interpolate based on start
  const mid1Y = Math.round(startY - (startY - 38) * 0.15);
  const mid2Y = Math.round(startY - (startY - 38) * 0.55);

  const curvePath = `M45,${startY} C70,${startY - 2} 95,${startY - 7} 120,${mid1Y} C148,${mid1Y - 15} 168,${mid2Y + 10} 200,${mid2Y} C235,${mid2Y - 28} 275,48 320,38`;
  const fillPath = `${curvePath} L320,175 L45,175 Z`;

  // Situation label from profile
  const situation = profile.metrics[0]?.value ?? "your";

  return (
    <div className="mb-5 text-center">
      <div className="text-[#6B6B80] text-[10px] font-semibold tracking-[0.08em] uppercase mb-2.5 text-center">
        Your Reconnection Trajectory
      </div>
      <svg viewBox="0 0 360 210" className="w-full block max-w-[320px] mx-auto">
        <defs>
          <linearGradient id="traj-lg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a955ff"/>
            <stop offset="60%" stopColor="#c44fff"/>
            <stop offset="100%" stopColor="#ea51ff"/>
          </linearGradient>
          <linearGradient id="traj-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a955ff" stopOpacity="0.10"/>
            <stop offset="100%" stopColor="#a955ff" stopOpacity="0"/>
          </linearGradient>
          <filter id="traj-glow">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Subtle horizontal grid */}
        <line x1="45" y1="175" x2="320" y2="175" stroke="#2E2E2E" strokeWidth="0.4" opacity="0.35"/>
        <line x1="45" y1="145" x2="320" y2="145" stroke="#2E2E2E" strokeWidth="0.3" opacity="0.15"/>
        <line x1="45" y1="115" x2="320" y2="115" stroke="#2E2E2E" strokeWidth="0.3" opacity="0.15"/>
        <line x1="45" y1="85" x2="320" y2="85" stroke="#2E2E2E" strokeWidth="0.3" opacity="0.15"/>
        <line x1="45" y1="55" x2="320" y2="55" stroke="#2E2E2E" strokeWidth="0.3" opacity="0.15"/>

        {/* Fill under curve */}
        <path d={fillPath} fill="url(#traj-fill)"/>

        {/* Glow */}
        <path d={curvePath} stroke="url(#traj-lg)" strokeWidth="3" fill="none" filter="url(#traj-glow)" opacity="0.35"/>

        {/* Main S-curve */}
        <path d={curvePath} stroke="url(#traj-lg)" strokeWidth="2.5" fill="none" strokeLinecap="round"/>

        {/* Dots on curve */}
        <circle cx="45" cy={startY} r="4.5" fill="#110B1A" stroke="#a955ff" strokeWidth="2"/>
        <circle cx="120" cy={mid1Y} r="5" fill="#110B1A" stroke="#b450ff" strokeWidth="2.5"/>
        <circle cx="200" cy={mid2Y} r="5" fill="#110B1A" stroke="#d44dff" strokeWidth="2.5"/>
        <circle cx="320" cy="38" r="5.5" fill="#110B1A" stroke="#ea51ff" strokeWidth="2.5"/>

        {/* Vertical dashed connectors */}
        <line x1="120" y1="75" x2="120" y2={mid1Y - 7} stroke="#b450ff" strokeWidth="0.7" strokeDasharray="3,3" opacity="0.35"/>
        <line x1="200" y1="55" x2="200" y2={mid2Y - 7} stroke="#d44dff" strokeWidth="0.7" strokeDasharray="3,3" opacity="0.35"/>
        <line x1="305" y1="30" x2="305" y2="40" stroke="#ea51ff" strokeWidth="0.7" strokeDasharray="3,3" opacity="0.35"/>

        {/* Staircase labels */}
        <text x="120" y="68" textAnchor="middle" fill="#b450ff" fontSize="9.5" fontWeight="600">You stop chasing</text>
        <text x="200" y="48" textAnchor="middle" fill="#d44dff" fontSize="9.5" fontWeight="600">She notices the shift</text>
        <text x="305" y="24" textAnchor="end" fill="#ea51ff" fontSize="9.5" fontWeight="600">Real reconnection</text>

        {/* Bottom axis */}
        <text x="45" y="192" textAnchor="middle" fill="#6B6B80" fontSize="9.5" fontWeight="500">Now</text>
        <text x="120" y="192" textAnchor="middle" fill="#6B6B80" fontSize="9.5" fontWeight="500">1 week</text>
        <text x="200" y="192" textAnchor="middle" fill="#6B6B80" fontSize="9.5" fontWeight="500">2 weeks</text>
        <text x="320" y="192" textAnchor="middle" fill="#6B6B80" fontSize="9.5" fontWeight="500">1 month</text>
      </svg>
      <p className="text-[#6B6B80] text-[10px] mt-2 text-center">
        Based on your {situation.toLowerCase()} breakup situation
      </p>
    </div>
  );
}
