import { Shield } from "lucide-react";

export function Guarantee() {
  return (
    <div className="flex items-center gap-3 border border-white/6 rounded-2xl p-4 mb-6">
      <div className="w-10 h-10 rounded-full bg-[rgba(85,255,136,0.08)] flex items-center justify-center shrink-0">
        <Shield className="w-5 h-5 text-[#55FF88]" />
      </div>
      <div>
        <h3 className="text-sm font-semibold mb-0.5">30-Day Money-Back Guarantee</h3>
        <p className="text-xs text-[#6B6B80]">
          Not satisfied? Full refund, no questions asked. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
