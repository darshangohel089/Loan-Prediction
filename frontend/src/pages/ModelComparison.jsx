import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { getModels } from '../api/axios'
import ModelCard from '../components/ModelCard'
import ConfusionMatrix from '../components/ConfusionMatrix'
import { Loader2 } from 'lucide-react'

const METRIC_COLORS = {
  accuracy: '#0f5c4d',
  precision: '#1d4ed8',
  recall: '#b45309',
  f1_score: '#64748b',
}

export default function ModelComparison() {
  const [models, setModels] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    getModels()
      .then((r) => {
        setModels(r.data)
        setSelected(r.data[0]?.key ?? null)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-accent" size={30} />
      </div>
    )
  }

  const barData = models.map((m) => ({
    name: m.name
      .replace('K-Nearest Neighbors (k=5)', 'KNN')
      .replace('Logistic Regression', 'LR')
      .replace('Naive Bayes', 'NB')
      .replace('Decision Tree', 'DT'),
    Accuracy: +(m.accuracy * 100).toFixed(2),
    Precision: +(m.precision * 100).toFixed(2),
    Recall: +(m.recall * 100).toFixed(2),
    'F1-Score': +(m.f1_score * 100).toFixed(2),
  }))

  const selectedModel = models.find((m) => m.key === selected)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          Model Comparison
        </h1>
        <p className="text-base text-ink-muted mt-2">
          Compare accuracy, precision, recall, and confusion matrices across all four trained
          models.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {models.map((m) => (
          <ModelCard key={m.key} model={m} />
        ))}
      </div>

      <div className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-4">Metrics Comparison</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border-line))" />
            <XAxis dataKey="name" tick={{ fontSize: 13, fill: 'rgb(var(--text-muted))' }} />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 13, fill: 'rgb(var(--text-muted))' }}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              formatter={(v) => `${v}%`}
              contentStyle={{
                backgroundColor: 'rgb(var(--bg-surface))',
                borderColor: 'rgb(var(--border-line))',
                borderRadius: '0.75rem',
                color: 'rgb(var(--text-primary))',
              }}
            />
            <Legend />
            <Bar dataKey="Accuracy" fill={METRIC_COLORS.accuracy} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Precision" fill={METRIC_COLORS.precision} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Recall" fill={METRIC_COLORS.recall} radius={[4, 4, 0, 0]} />
            <Bar dataKey="F1-Score" fill={METRIC_COLORS.f1_score} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="surface-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-ink">Confusion Matrix</h2>
            <p className="text-sm text-ink-muted">Evaluated on 51,070 test records (20% split).</p>
          </div>
          <div className="inline-flex flex-wrap gap-1.5 bg-subtle p-1 rounded-xl">
            {models.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelected(m.key)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                  selected === m.key
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {m.name.replace('K-Nearest Neighbors (k=5)', 'KNN')}
              </button>
            ))}
          </div>
        </div>
        {selectedModel && (
          <div className="max-w-md mx-auto">
            <ConfusionMatrix matrix={selectedModel.confusion_matrix} />
          </div>
        )}
      </div>

      <div className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-4">Detailed Metrics Table</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[13px] font-semibold text-ink-muted">
                <th className="py-3 pr-4">Model</th>
                <th className="py-3 px-4">Accuracy</th>
                <th className="py-3 px-4">Precision</th>
                <th className="py-3 px-4">Recall</th>
                <th className="py-3 pl-4">F1-Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {models.map((m) => (
                <tr key={m.key} className="hover:bg-subtle/50">
                  <td className="py-3 pr-4 font-semibold text-ink">{m.name}</td>
                  <td className="py-3 px-4 text-ink">{(m.accuracy * 100).toFixed(2)}%</td>
                  <td className="py-3 px-4 text-ink-muted">{(m.precision * 100).toFixed(2)}%</td>
                  <td className="py-3 px-4 text-ink-muted">{(m.recall * 100).toFixed(2)}%</td>
                  <td className="py-3 pl-4 text-ink-muted">{(m.f1_score * 100).toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
