import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getHistory, deleteHistory, clearHistory } from '../api/axios'
import {
  History as HistoryIcon,
  Trash2,
  RefreshCw,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react'

const MODEL_LABELS = {
  logistic_regression: 'Logistic Regression',
  decision_tree: 'Decision Tree',
  knn: 'KNN (k=5)',
  naive_bayes: 'Naive Bayes',
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function History() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getHistory(0, 100)
      setRecords(res.data)
    } catch {
      toast.error('Could not load saved checks.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleDelete = async (id) => {
    try {
      await deleteHistory(id)
      setRecords((prev) => prev.filter((r) => r.id !== id))
      toast.success('Record removed')
    } catch {
      toast.error('Could not remove record')
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Delete all saved loan checks? This cannot be undone.')) return
    try {
      await clearHistory()
      setRecords([])
      toast.success('History cleared')
    } catch {
      toast.error('Could not clear history')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Saved Loan Checks
          </h1>
          <p className="text-base text-ink-muted mt-1.5 tabular-nums">
            {records.length} saved check{records.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={load} className="btn-secondary">
            <RefreshCw size={15} />
            Refresh
          </button>
          {records.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <Trash2 size={15} />
              Clear all
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="animate-spin text-accent" size={30} />
        </div>
      ) : records.length === 0 ? (
        <div className="surface-panel text-center py-14">
          <HistoryIcon size={36} className="mx-auto text-ink-muted/60 mb-3" />
          <p className="text-base font-semibold text-ink">No saved loan checks yet</p>
          <p className="text-sm text-ink-muted mt-1 mb-5">
            Run a loan check and your results will show up here.
          </p>
          <Link to="/predict" className="btn-primary">
            Check a loan
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((r) => {
            const isDefault = r.prediction === 1
            const isOpen = expanded === r.id
            return (
              <div key={r.id} className="surface-panel p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-start gap-3">
                    {isDefault ? (
                      <AlertTriangle
                        size={20}
                        className="text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                      />
                    ) : (
                      <CheckCircle2
                        size={20}
                        className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span
                          className={`text-base font-semibold ${
                            isDefault
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {isDefault ? 'High risk (Default)' : 'Low risk (No Default)'}
                        </span>
                        <span className="text-sm text-ink-muted">
                          · {MODEL_LABELS[r.model_used] ?? r.model_used}
                        </span>
                        {r.confidence !== null && r.confidence !== undefined && (
                          <span className="text-[13px] text-ink-muted tabular-nums">
                            · {(r.confidence * 100).toFixed(1)}% confidence
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-ink-muted mt-0.5 tabular-nums">
                        {formatDate(r.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : r.id)}
                      className="btn-secondary px-3 py-1.5 text-[13px]"
                    >
                      {isOpen ? 'Hide details' : 'View details'}
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      aria-label="Delete saved check"
                      title="Delete"
                      className="p-2 rounded-xl border border-line text-ink-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {isOpen && r.input_features && (
                  <div className="mt-4 pt-4 border-t border-line">
                    <p className="text-[13px] font-semibold text-ink-muted mb-3">
                      Details Entered
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {Object.entries(r.input_features).map(([k, v]) => (
                        <div key={k} className="rounded-xl bg-canvas border border-line/60 p-2.5">
                          <p className="text-[12px] text-ink-muted capitalize">
                            {k.replace(/_/g, ' ')}
                          </p>
                          <p className="text-[13px] font-semibold text-ink tabular-nums mt-0.5">
                            {String(v)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
