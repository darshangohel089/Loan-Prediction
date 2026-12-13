import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import PredictionForm from '../components/PredictionForm'
import PredictionResult from '../components/PredictionResult'
import { predictSingle, predictAll, checkHealth } from '../api/axios'
import { BrainCircuit, Loader2, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react'

export default function Predict() {
  const [loading, setLoading]           = useState(false)
  const [result, setResult]             = useState(null)
  const [allResults, setAllResults]     = useState(null)
  const [inputSummary, setInputSummary] = useState(null)
  const [mode, setMode]                 = useState(null)   // 'single' | 'all'
  const [serverStatus, setServerStatus] = useState('checking') // 'checking' | 'ready' | 'error'
  const [serverError, setServerError]   = useState(null)

  const wakeUpServer = useCallback(async () => {
    setServerStatus('checking')
    setServerError(null)
    try {
      await checkHealth()
      setServerStatus('ready')
    } catch (err) {
      setServerStatus('error')
      setServerError(err.message || 'Unable to connect to the backend server.')
    }
  }, [])

  useEffect(() => {
    wakeUpServer()
  }, [wakeUpServer])

  const handleSingle = async (payload) => {
    setLoading(true)
    setResult(null)
    setAllResults(null)
    try {
      const res = await predictSingle(payload)
      setResult(res.data.result)
      setInputSummary(res.data.input_summary)
      setMode('single')
      toast.success('Prediction complete!')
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
      toast.success('All models compared!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <BrainCircuit className="text-blue-600" size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loan Default Prediction</h1>
          <p className="text-sm text-gray-500">Fill in the applicant's details and select a model to predict</p>
        </div>
      </div>

      {/* Server Status Banner */}
      {serverStatus === 'checking' && (
        <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3 text-blue-800">
          <div className="flex items-center gap-3">
            <Loader2 className="animate-spin text-blue-600 shrink-0" size={20} />
            <div>
              <p className="text-sm font-semibold">Preparing prediction server...</p>
              <p className="text-xs text-blue-600">The Render backend is waking up from sleep mode. This usually takes 30–60 seconds on the free tier.</p>
            </div>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full shrink-0">
            Waking Up
          </span>
        </div>
      )}

      {serverStatus === 'ready' && (
        <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 flex items-center justify-between gap-3 text-green-800">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-green-600 shrink-0" size={20} />
            <div>
              <p className="text-sm font-semibold">Prediction server ready</p>
              <p className="text-xs text-green-600">Backend is online and ready to process loan default predictions.</p>
            </div>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 bg-green-100 text-green-700 rounded-full shrink-0">
            Online
          </span>
        </div>
      )}

      {serverStatus === 'error' && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-600 shrink-0" size={20} />
            <div>
              <p className="text-sm font-semibold">Prediction server is still warming up or unreachable</p>
              <p className="text-xs text-amber-700">
                {serverError || 'The Render instance might need another moment to finish spinning up.'}
              </p>
            </div>
          </div>
          <button
            onClick={wakeUpServer}
            type="button"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            Retry Connection
          </button>
        </div>
      )}

      {/* Form */}
      <PredictionForm
        onSubmit={handleSingle}
        onSubmitAll={handleAll}
        loading={loading}
        serverReady={serverStatus === 'ready'}
      />

      {/* Results */}
      {(result || allResults) && (
        <PredictionResult
          result={mode === 'single' ? result : null}
          allResults={mode === 'all' ? allResults : null}
          inputSummary={inputSummary}
        />
      )}
    </div>
  )
}
