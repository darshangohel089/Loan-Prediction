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
        <span className="font-medium text-ink">Repayment vs. Default Probability</span>
        <span className="font-semibold text-ink tabular-nums">
          {safePct}% repay · {defaultPct}% default
        </span>
      </div>

      <div
        className="w-full h-3.5 rounded-full bg-subtle overflow-hidden flex"
        role="progressbar"
        aria-valuenow={defaultPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Default risk probability ${defaultPct} percent`}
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
          Low risk (No Default): {safePct}%
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 dark:bg-red-500 inline-block" />
          Default risk: {defaultPct}%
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
        detail: 'Scores above 700 historically correspond to stronger repayment track records.',
        tone: 'positive',
      })
    } else if (score < 600) {
      factors.push({
        label: `Lower credit score (${score})`,
        detail: 'Scores below 600 typically signal higher historical repayment risk.',
        tone: 'caution',
      })
    } else {
      factors.push({
        label: `Moderate credit score (${score})`,
        detail: 'Sits in the mid-range where income and debt obligations carry extra weight.',
        tone: 'neutral',
      })
    }
  }

  const dti = Number(summary.dti_ratio)
  if (!Number.isNaN(dti)) {
    const pct = Math.round(dti * 100)
    if (dti <= 0.36) {
      factors.push({
        label: `Manageable debt-to-income ratio (${pct}%)`,
        detail: 'Monthly debt obligations remain within the conventional 36% guideline.',
        tone: 'positive',
      })
    } else if (dti > 0.5) {
      factors.push({
        label: `Elevated debt-to-income ratio (${pct}%)`,
        detail: 'More than half of monthly gross income is committed to debt service.',
        tone: 'caution',
      })
    } else {
      factors.push({
        label: `Moderate debt-to-income ratio (${pct}%)`,
        detail: 'Debt obligations take up a noticeable share of monthly gross income.',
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
        label: 'Conservative loan-to-income ratio',
        detail: `Requested amount ($${loanAmt.toLocaleString()}) is within one year of annual income.`,
        tone: 'positive',
      })
    } else if (ratio >= 2.5) {
      factors.push({
        label: 'High loan amount relative to income',
        detail: `Requested loan is ${ratio.toFixed(1)}x annual gross income.`,
        tone: 'caution',
      })
    }
  }

  if (summary.employmenttype === 'Unemployed') {
    factors.push({
      label: 'Currently unemployed',
      detail: 'Absence of active employment income increases repayment uncertainty.',
      tone: 'caution',
    })
  } else if (Number(summary.monthsemployed) >= 24) {
    factors.push({
      label: `Stable employment tenure (${summary.monthsemployed} months)`,
      detail: 'Two or more years with an employer supports steady income continuity.',
      tone: 'positive',
    })
  }

  if (summary.hascosigner === 'Yes') {
    factors.push({
      label: 'Co-signer included',
      detail: 'A co-signer adds secondary repayment backing to the loan application.',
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
              {isDefault ? 'High risk (Default likely)' : 'Low risk (Likely to repay)'}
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
          This model outputs a binary classification without probability scores.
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
    <section
      aria-live="polite"
      className="mt-8 space-y-6"
    >
      {/* Prominent Outcome Hero Banner */}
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
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                {isMulti
                  ? overallRiskHigh
                    ? 'Elevated Default Risk Across Models'
                    : 'Low Risk Across Models'
                  : overallRiskHigh
                  ? 'High Risk — Potential Default Detected'
                  : 'Low Risk — Likely to Repay on Time'}
              </h2>
              <p className="text-sm sm:text-base text-ink-muted mt-1.5 max-w-2xl leading-relaxed">
                {isMulti ? (
                  <>
                    <strong>{noDefaultCount}</strong> of {results.length} models predicted{' '}
                    <strong>No Default</strong>, and <strong>{defaultCount}</strong> predicted{' '}
                    <strong>Default</strong> for this applicant profile.
                  </>
                ) : overallRiskHigh ? (
                  <>
                    Based on the profile evaluated by <strong>{primaryResult.model_label}</strong>,
                    this application shows patterns associated with higher historical default risk.
                  </>
                ) : (
                  <>
                    Based on the profile evaluated by <strong>{primaryResult.model_label}</strong>,
                    this application aligns with borrowers who historically repaid their loans.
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
              Edit details
            </button>
          )}
        </div>

        {/* Single-model primary probability meter */}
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
            <h3 className="text-lg font-semibold text-ink">Key Applicant Profile Factors</h3>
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
            <span>Submitted Application Details</span>
            <span className="inline-flex items-center gap-1 text-[13px] text-accent-ink font-medium">
              View all 16 fields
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

      {/* Mandatory Disclaimer */}
      <div className="rounded-xl border border-line bg-subtle/60 px-4 py-3.5 flex items-start gap-3 text-[13px] text-ink-muted">
        <Info size={16} className="shrink-0 mt-0.5 text-accent" />
        <p>
          <strong>Disclaimer:</strong> This prediction is a statistical estimate generated from
          historical loan records and is provided for informational guidance only. It does not
          constitute financial advice or a final credit or lending decision.
        </p>
      </div>
    </section>
  )
}
