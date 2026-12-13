import { TrendingUp } from 'lucide-react'

const METRIC_COLORS = {
  accuracy: 'bg-[#0f5c4d] dark:bg-[#2bb598]',
  precision: 'bg-[#1d4ed8] dark:bg-[#60a5fa]',
  recall: 'bg-[#b45309] dark:bg-[#fbbf24]',
  f1_score: 'bg-[#64748b] dark:bg-[#94a3b8]',
}

function MetricBar({ label, value, colorClass }) {
  const pct = Math.round(value * 100)
  return (
    <div>
      <div className="flex justify-between text-[13px] text-ink-muted mb-1">
        <span>{label}</span>
        <span className="font-semibold text-ink tabular-nums">{(value * 100).toFixed(2)}%</span>
      </div>
      <div className="w-full bg-subtle rounded-full h-2 overflow-hidden">
        <div
          className={`h-2 rounded-full ${colorClass} transition-[width] duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function ModelCard({ model }) {
  return (
    <div className="surface-panel p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={18} className="text-accent shrink-0" />
        <h3 className="font-semibold text-base text-ink">{model.name}</h3>
      </div>
      <div className="space-y-3">
        <MetricBar label="Accuracy" value={model.accuracy} colorClass={METRIC_COLORS.accuracy} />
        <MetricBar label="Precision" value={model.precision} colorClass={METRIC_COLORS.precision} />
        <MetricBar label="Recall" value={model.recall} colorClass={METRIC_COLORS.recall} />
        <MetricBar label="F1-Score" value={model.f1_score} colorClass={METRIC_COLORS.f1_score} />
      </div>
    </div>
  )
}
