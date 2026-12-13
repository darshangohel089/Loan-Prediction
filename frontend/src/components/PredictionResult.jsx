import {
  CheckCircle2,
  AlertTriangle,
  Info,
  Pencil,
  TrendingUp,
  ShieldAlert,
  ChevronDown,
} from 'lucide-react'

function RiskMeter({ defaultProb, noDefaultProb }) {
  const defaultPct = Math.round((defaultProb ?? 0) * 100)
  const safePct = Math.round((noDefaultProb ?? 0) * 100)

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-ink">Chance of Paying Back vs. Risk</span>
        <span className="font-semibold text-ink tabular-nums">
          {safePct}% safe · {defaultPct}% risk
        </span>
      </div>

      <div
        className="w-full h-3.5 rounded-full bg-subtle overflow-hidden flex"
        role="progressbar"
        aria-valuenow={defaultPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Risk of missing payments ${defaultPct} percent`}
      >
        <div
          className="h-full bg-emerald-600 dark:bg-emerald-500 transition-[width] duration-500"
          style={{ width: `${safePct}%` }}
        />
        <div
          className="h-full bg-red-600 dark:bg-red-500 transition-[width] duration-500"
          style={{ width: `${defaultPct}%` }}
        />
      </div>

      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px] text-ink-muted tabular-nums">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 dark:bg-emerald-500 inline-block" />
          Likely to pay back: {safePct}%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 dark:bg-red-500 inline-block" />
          Risk of missing payments: {defaultPct}%
        </span>
      </div>
    </div>
  )
}

function deriveProfileFactors(summary) {
  if (!summary) return []
  const factors = []

  const score = Number(summary.creditscore)
  if (!Number.isNaN(score)) {
    if (score >= 700) {
      factors.push({
        label: `Strong credit score (${score})`,
        detail: 'People with scores above 700 usually pay their loans back on time.',
        tone: 'positive',
      })
    } else if (score < 600) {
      factors.push({
        label: `Low credit score (${score})`,
        detail: 'Scores under 600 are linked with a higher chance of missed payments.',
        tone: 'caution',
      })
    } else {
      factors.push({
        label: `Average credit score (${score})`,
        detail: 'Sits in the middle range, so income and debt matter even more.',
        tone: 'neutral',
      })
    }
  }

  const dti = Number(summary.dti_ratio)
  if (!Number.isNaN(dti)) {
    const pct = Math.round(dti * 100)
    if (dti <= 0.36) {
      factors.push({
        label: `Low monthly debt (${pct}% of pay)`,
        detail: 'Your current debt payments stay comfortably below 36% of your income.',
        tone: 'positive',
      })
    } else if (dti > 0.5) {
      factors.push({
        label: `Heavy monthly debt (${pct}% of pay)`,
        detail: 'Over half of your monthly income already goes toward paying debts.',
        tone: 'caution',
      })
    } else {
      factors.push({
        label: `Moderate monthly debt (${pct}% of pay)`,
        detail: 'A fair share of monthly pay already goes to existing debts.',
        tone: 'neutral',
      })
    }
  }

  const income = Number(summary.income)
  const loanAmt = Number(summary.loanamount)
  if (income > 0 && loanAmt > 0) {
    const ratio = loanAmt / income
    if (ratio <= 1.0) {
      factors.push({
        label: 'Loan fits your yearly pay',
        detail: `The loan ($${loanAmt.toLocaleString()}) is less than one year of your income.`,
        tone: 'positive',
      })
    } else if (ratio >= 2.5) {
      factors.push({
        label: 'Large loan compared to pay',
        detail: `The loan is ${ratio.toFixed(1)} times higher than your yearly income.`,
        tone: 'caution',
      })
    }
  }

  if (summary.employmenttype === 'Unemployed') {
    factors.push({
      label: 'Not currently working',
      detail: 'Without regular work income, keeping up with payments can be harder.',
      tone: 'caution',
    })
  } else if (Number(summary.monthsemployed) >= 24) {
    factors.push({
      label: `Steady job (${summary.monthsemployed} months)`,
      detail: 'Staying in a job for 2 or more years shows steady income.',
      tone: 'positive',
    })
  }

  if (summary.hascosigner === 'Yes') {
    factors.push({
      label: 'Has a co-signer',
      detail: 'Having a co-signer gives extra backing if payments get tight.',
      tone: 'positive',
    })
  }

  return factors.slice(0, 4)
}

function SingleModelCard({ result }) {
  const isDefault = result.prediction === 1
  const hasProba = result.confidence !== null && result.confidence !== undefined

  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 ${
        isDefault
          ? 'border-red-300 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/30'
          : 'border-emerald-300 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          {isDefault ? (
            <AlertTriangle size={22} className="text-red-600 dark:text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 size={22} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
          )}
          <div>
            <p className="text-sm font-semibold text-ink">{result.model_label}</p>
            <p className="text-[13px] text-ink-muted">
              {isDefault ? 'High risk (May miss payments)' : 'Low risk (Likely to repay)'}
            </p>
          </div>
        </div>
        <span
          className={`text-sm font-bold px-3 py-1 rounded-full shrink-0 ${
            isDefault
              ? 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-200'
              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
          }`}
        >
          {result.prediction_label}
        </span>
      </div>

      {hasProba ? (
        <RiskMeter
          defaultProb={result.default_probability}
          noDefaultProb={result.no_default_probability}
        />
      ) : (
        <p className="text-sm text-ink-muted">
          This model gives a simple Yes/No result without a percentage score.
        </p>
      )}
    </div>
  )
}

export default function PredictionResult({ result, allResults, inputSummary, onEdit }) {
  const results = allResults ?? (result ? [result] : [])
  if (!results.length) return null

  const isMulti = results.length > 1
  const defaultCount = results.filter((r) => r.prediction === 1).length
  const noDefaultCount = results.length - defaultCount
  const primaryResult = results[0]
  const overallRiskHigh = isMulti ? defaultCount > noDefaultCount : primaryResult.prediction === 1
  const factors = deriveProfileFactors(inputSummary)

  return (
    <section aria-live="polite" className="mt-8 space-y-6">
      {/* Outcome Hero Banner */}
      <div
        className={`rounded-2xl border p-6 sm:p-8 ${
          overallRiskHigh
            ? 'border-red-300 dark:border-red-800 bg-red-50/80 dark:bg-red-950/35'
            : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/35'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`p-3 rounded-xl shrink-0 ${
                overallRiskHigh
                  ? 'bg-red-100 dark:bg-red-900/60 text-red-700 dark:text-red-300'
                  : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {overallRiskHigh ? <ShieldAlert size={28} /> : <CheckCircle2 size={28} />}
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                {isMulti
                  ? overallRiskHigh
                    ? 'High Risk — May Struggle to Repay'
                    : 'Low Risk — Likely to Pay Back on Time'
                  : overallRiskHigh
                  ? 'High Risk — May Struggle to Repay'
                  : 'Low Risk — Likely to Pay Back on Time'}
              </h2>
              <p className="text-sm sm:text-base text-ink-muted mt-1.5 max-w-2xl leading-relaxed">
                {isMulti ? (
                  <>
                    <strong>{noDefaultCount}</strong> out of {results.length} models say{' '}
                    <strong>Low Risk</strong>, and <strong>{defaultCount}</strong> say{' '}
                    <strong>High Risk</strong> for this loan.
                  </>
                ) : overallRiskHigh ? (
                  <>
                    <strong>{primaryResult.model_label}</strong> found patterns similar to past
                    loans where payments were missed.
                  </>
                ) : (
                  <>
                    <strong>{primaryResult.model_label}</strong> found patterns similar to past
                    loans that were paid back on time.
                  </>
                )}
              </p>
            </div>
          </div>

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="btn-secondary shrink-0 self-start sm:self-center"
            >
              <Pencil size={15} />
              Edit & try again
            </button>
          )}
        </div>

        {!isMulti &&
          primaryResult.confidence !== null &&
          primaryResult.confidence !== undefined && (
            <div className="mt-6 pt-5 border-t border-black/10 dark:border-white/10">
              <RiskMeter
                defaultProb={primaryResult.default_probability}
                noDefaultProb={primaryResult.no_default_probability}
              />
            </div>
          )}
      </div>

      {/* Multi-model breakdown */}
      {isMulti && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((r) => (
            <SingleModelCard key={r.model_name} result={r} />
          ))}
        </div>
      )}

      {/* Key Profile Factors */}
      {factors.length > 0 && (
        <div className="surface-panel">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-accent shrink-0" />
            <h3 className="text-lg font-semibold text-ink">What Stood Out in Your Details</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {factors.map((f) => (
              <div
                key={f.label}
                className="p-4 rounded-xl border border-line bg-canvas/70 flex items-start gap-3"
              >
                <span
                  className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                    f.tone === 'positive'
                      ? 'bg-emerald-600 dark:bg-emerald-400'
                      : f.tone === 'caution'
                      ? 'bg-red-600 dark:bg-red-400'
                      : 'bg-amber-500'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-ink">{f.label}</p>
                  <p className="text-[13px] text-ink-muted mt-0.5 leading-snug">{f.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submitted Details Expandable */}
      {inputSummary && (
        <details className="surface-panel group">
          <summary className="font-semibold text-ink text-sm list-none flex items-center justify-between cursor-pointer select-none">
            <span>All Details You Entered</span>
            <span className="inline-flex items-center gap-1 text-[13px] text-accent-ink font-medium">
              Show all 16 items
              <ChevronDown
                size={16}
                className="transition-transform duration-150 group-open:rotate-180"
              />
            </span>
          </summary>
          <div className="mt-5 pt-4 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(inputSummary).map(([k, v]) => (
              <div key={k} className="p-3 rounded-xl bg-canvas border border-line/60">
                <p className="text-[12px] text-ink-muted capitalize">{k.replace(/_/g, ' ')}</p>
                <p className="text-sm font-semibold text-ink mt-0.5 tabular-nums truncate">
                  {String(v)}
                </p>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Disclaimer */}
      <div className="rounded-xl border border-line bg-subtle/60 px-4 py-3.5 flex items-start gap-3 text-[13px] text-ink-muted">
        <Info size={16} className="shrink-0 mt-0.5 text-accent" />
        <p>
          <strong>Please note:</strong> This result is only an estimate based on past loan records.
          It is not financial advice or a final bank approval.
        </p>
      </div>
    </section>
  )
}
