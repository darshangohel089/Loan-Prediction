import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import PredictionForm from '../components/PredictionForm'
import PredictionResult from '../components/PredictionResult'
import { predictSingle, predictAll } from '../api/axios'
import { Loader2 } from 'lucide-react'

export default function Predict() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [allResults, setAllResults] = useState(null)
  const [inputSummary, setInputSummary] = useState(null)
  const [mode, setMode] = useState(null)
  const formTopRef = useRef(null)
  const resultRef = useRef(null)

  const scrollToResult = () => {
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const handleEdit = () => {
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSingle = async (payload) => {
    setLoading(true)
    setResult(null)
    setAllResults(null)
    try {
      const res = await predictSingle(payload)
      setResult(res.data.result)
      setInputSummary(res.data.input_summary)
      setMode('single')
      toast.success('Loan check finished!')
      scrollToResult()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAll = async (payload) => {
    setLoading(true)
    setResult(null)
    setAllResults(null)
    try {
      const res = await predictAll(payload)
      setAllResults(res.data.results)
      setInputSummary(res.data.input_summary)
      setMode('all')
      toast.success('All 4 models checked!')
      scrollToResult()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={formTopRef} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Page Header */}
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Check Your Loan Risk
        </h1>
        <p className="text-base text-ink-muted mt-2 leading-relaxed">
          Fill in 4 short steps below to see how likely the loan is to be paid back on time.
        </p>
      </div>

      {/* Step-by-step Wizard */}
      <PredictionForm onSubmit={handleSingle} onSubmitAll={handleAll} loading={loading} />

      {/* Active Prediction Loading Notice */}
      {loading && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-line bg-surface p-5 flex items-center gap-3.5"
        >
          <Loader2 size={20} className="animate-spin text-accent shrink-0" />
          <div>
            <p className="text-sm font-semibold text-ink">Checking your loan details...</p>
            <p className="text-[13px] text-ink-muted">
              Please wait while we calculate the result. The first check may take up to a minute
              while the server wakes up.
            </p>
          </div>
        </div>
      )}

      {/* Results */}
      <div ref={resultRef}>
        {(result || allResults) && (
          <PredictionResult
            result={mode === 'single' ? result : null}
            allResults={mode === 'all' ? allResults : null}
            inputSummary={inputSummary}
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  )
}
