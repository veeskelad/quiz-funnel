interface Metric {
  label: string;
  value: string;
  color?: string;
}

interface MetricCardsProps {
  metrics: [Metric, Metric, Metric];
}

export function MetricCards({ metrics }: MetricCardsProps) {
  return (
    <div className="flex gap-3 mb-6">
      {metrics.map((m) => (
        <div key={m.label} className="flex-1 border border-white/6 rounded-2xl p-3.5 text-center">
          <div className="text-[#6B6B80] text-[11px] font-medium mb-1">{m.label}</div>
          <div
            className="text-lg font-extrabold"
            style={{ color: m.color || "#ea51ff" }}
          >
            {m.value}
          </div>
        </div>
      ))}
    </div>
  );
}
