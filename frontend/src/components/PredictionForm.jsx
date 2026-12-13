import { useState } from 'react'
import {
  User,
  Briefcase,
  Landmark,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ShieldCheck,
  GitCompare,
  Loader2,
  Check,
  Minus,
  Plus,
  AlertCircle,
} from 'lucide-react'

const EDUCATION_OPTIONS = ["High School", "Bachelor's", "Master's", "PhD"]
const EMPLOYMENT_OPTIONS = ["Full-time", "Part-time", "Self-employed", "Unemployed"]
const MARITAL_OPTIONS = ["Single", "Married", "Divorced"]
const LOAN_PURPOSE_OPTIONS = ["Home", "Auto", "Education", "Business", "Other"]
const YES_NO_OPTIONS = ["No", "Yes"]
const LOAN_TERM_PRESETS = [12, 24, 36, 48, 60]

const MODEL_OPTIONS = [
  {
    value: 'logistic_regression',
    label: 'Logistic Regression',
    note: 'Highest overall accuracy (88.6%) — recommended default.',
  },
  {
    value: 'decision_tree',
    label: 'Decision Tree',
    note: 'Highest default detection recall (23.1%) — flags more borderline risks.',
  },
  {
    value: 'knn',
    label: 'K-Nearest Neighbors (k=5)',
    note: 'Compares against the 5 most similar historical loans.',
  },
  {
    value: 'naive_bayes',
    label: 'Naive Bayes',
    note: 'Conservative probabilistic classifier with highest precision.',
  },
]

const STEPS = [
  { id: 0, title: 'Personal Info', short: 'Personal', icon: User },
  { id: 1, title: 'Income & Work', short: 'Income', icon: Briefcase },
  { id: 2, title: 'Loan Details', short: 'Loan', icon: Landmark },
  { id: 3, title: 'Credit & Model', short: 'Credit', icon: CreditCard },
]

export const DEFAULT_FORM_VALUES = {
  age: '35',
  income: '60000',
  loanamount: '50000',
  creditscore: '650',
  monthsemployed: '36',
  numcreditlines: '3',
  interestrate: '10.5',
  loanterm: '36',
  dti_ratio: '0.35',
  education: "Bachelor's",
  employmenttype: 'Full-time',
  maritalstatus: 'Married',
  hasmortgage: 'No',
  hasdependents: 'No',
  loanpurpose: 'Home',
  hascosigner: 'No',
  model_name: 'logistic_regression',
}

function validateStep(stepIndex, form) {
  const errors = {}
  const num = (v) => (v === '' || v === null || v === undefined ? NaN : Number(v))

  if (stepIndex === 0) {
    const age = num(form.age)
    if (Number.isNaN(age) || !Number.isInteger(age) || age < 18 || age > 100) {
      errors.age = 'Please enter a whole age between 18 and 100 years.'
    }
    if (!EDUCATION_OPTIONS.includes(form.education)) {
      errors.education = 'Please select an education level.'
    }
    if (!MARITAL_OPTIONS.includes(form.maritalstatus)) {
      errors.maritalstatus = 'Please select a marital status.'
    }
    if (!YES_NO_OPTIONS.includes(form.hasdependents)) {
      errors.hasdependents = 'Please indicate whether you have dependents.'
    }
  }

  if (stepIndex === 1) {
    if (!EMPLOYMENT_OPTIONS.includes(form.employmenttype)) {
      errors.employmenttype = 'Please select an employment type.'
    }
    const months = num(form.monthsemployed)
    if (Number.isNaN(months) || !Number.isInteger(months) || months < 0) {
      errors.monthsemployed = 'Please enter 0 or more whole months employed.'
    }
    const income = num(form.income)
    if (Number.isNaN(income) || !Number.isInteger(income) || income < 0) {
      errors.income = 'Please enter a valid annual income ($0 or higher).'
    }
    const dti = num(form.dti_ratio)
    if (Number.isNaN(dti) || dti < 0 || dti > 1) {
      errors.dti_ratio = 'Debt-to-income ratio must be between 0.00 and 1.00.'
    }
  }

  if (stepIndex === 2) {
    if (!LOAN_PURPOSE_OPTIONS.includes(form.loanpurpose)) {
      errors.loanpurpose = 'Please choose a loan purpose.'
    }
    const amount = num(form.loanamount)
    if (Number.isNaN(amount) || !Number.isInteger(amount) || amount < 1000) {
      errors.loanamount = 'Loan amount must be at least $1,000 (whole dollars).'
    }
    const term = num(form.loanterm)
    if (Number.isNaN(term) || !Number.isInteger(term) || term < 6 || term > 360) {
      errors.loanterm = 'Loan term must be a whole number between 6 and 360 months.'
    }
    const rate = num(form.interestrate)
    if (Number.isNaN(rate) || rate < 0 || rate > 30) {
      errors.interestrate = 'Interest rate must be between 0.0% and 30.0%.'
    }
  }

  if (stepIndex === 3) {
    const score = num(form.creditscore)
    if (Number.isNaN(score) || !Number.isInteger(score) || score < 300 || score > 850) {
      errors.creditscore = 'Credit score must be a whole number between 300 and 850.'
    }
    const lines = num(form.numcreditlines)
    if (Number.isNaN(lines) || !Number.isInteger(lines) || lines < 0) {
      errors.numcreditlines = 'Number of credit lines must be 0 or more.'
    }
    if (!YES_NO_OPTIONS.includes(form.hasmortgage)) {
      errors.hasmortgage = 'Please select Yes or No.'
    }
    if (!YES_NO_OPTIONS.includes(form.hascosigner)) {
      errors.hascosigner = 'Please select Yes or No.'
    }
  }

  return errors
}

function validateAll(form) {
  let allErrors = {}
  let firstBadStep = null
  for (let i = 0; i < STEPS.length; i += 1) {
    const stepErrors = validateStep(i, form)
    if (Object.keys(stepErrors).length > 0 && firstBadStep === null) {
      firstBadStep = i
    }
    allErrors = { ...allErrors, ...stepErrors }
  }
  return { allErrors, firstBadStep }
}

function getCreditBand(score) {
  const n = Number(score)
  if (Number.isNaN(n)) return ''
  if (n >= 740) return 'Excellent'
  if (n >= 670) return 'Good'
  if (n >= 580) return 'Fair'
  return 'Needs improvement'
}

function estimateMonthlyPayment(amountStr, rateStr, termStr) {
  const P = Number(amountStr)
  const annualRate = Number(rateStr)
  const n = Number(termStr)
  if (!P || P < 1000 || !n || n < 6 || Number.isNaN(annualRate) || annualRate < 0) return null
  if (annualRate === 0) return P / n
  const r = annualRate / 100 / 12
  return (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

function FieldWrapper({ id, label, unit, helper, error, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="label mb-0">
          {label}
        </label>
        {unit && (
          <span className="text-[13px] font-medium text-ink-muted tabular-nums shrink-0">
            {unit}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="error-text flex items-center gap-1.5">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </p>
      ) : (
        helper && (
          <p id={`${id}-help`} className="helper-text">
            {helper}
          </p>
        )
      )}
    </div>
  )
}

function RadioGroup({ label, name, value, onChange, options, columns = 2, error, helper }) {
  const gridClass =
    columns === 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : columns === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : columns === 5
      ? 'grid-cols-2 sm:grid-cols-5'
      : 'grid-cols-2'

  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className={`grid ${gridClass} gap-2.5`} role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const checked = value === opt
          return (
            <label
              key={opt}
              className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-[background-color,border-color,color] duration-150 select-none ${
                checked
                  ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                  : 'border-line bg-surface text-ink hover:bg-subtle'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={opt}
                checked={checked}
                onChange={() => onChange(opt)}
                className="sr-only"
              />
              {checked && <Check size={14} className="shrink-0" />}
              <span>{opt}</span>
            </label>
          )
        })}
      </div>
      {error ? (
        <p role="alert" className="error-text flex items-center gap-1.5">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </p>
      ) : (
        helper && <p className="helper-text">{helper}</p>
      )}
    </fieldset>
  )
}

export default function PredictionForm({ onSubmit, onSubmitAll, loading }) {
  const [form, setForm] = useState(DEFAULT_FORM_VALUES)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [maxVisited, setMaxVisited] = useState(0)

  const updateField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleNext = () => {
    const stepErrors = validateStep(step, form)
    if (Object.keys(stepErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...stepErrors }))
      return
    }
    const nextStep = Math.min(step + 1, STEPS.length - 1)
    setStep(nextStep)
    setMaxVisited((m) => Math.max(m, nextStep))
  }

  const handleBack = () => {
    setStep((s) => Math.max(s - 1, 0))
  }

  const handleStepClick = (targetStep) => {
    if (targetStep === step) return
    if (targetStep < step || targetStep <= maxVisited) {
      if (targetStep > step) {
        const stepErrors = validateStep(step, form)
        if (Object.keys(stepErrors).length > 0) {
          setErrors((prev) => ({ ...prev, ...stepErrors }))
          return
        }
      }
      setStep(targetStep)
    }
  }

  const handleReset = () => {
    setForm(DEFAULT_FORM_VALUES)
    setErrors({})
    setStep(0)
    setMaxVisited(0)
  }

  const buildPayload = () => ({
    age: Number(form.age),
    income: Number(form.income),
    loanamount: Number(form.loanamount),
    creditscore: Number(form.creditscore),
    monthsemployed: Number(form.monthsemployed),
    numcreditlines: Number(form.numcreditlines),
    interestrate: Number(form.interestrate),
    loanterm: Number(form.loanterm),
    dti_ratio: Number(form.dti_ratio),
    education: form.education,
    employmenttype: form.employmenttype,
    maritalstatus: form.maritalstatus,
    hasmortgage: form.hasmortgage,
    hasdependents: form.hasdependents,
    loanpurpose: form.loanpurpose,
    hascosigner: form.hascosigner,
    model_name: form.model_name,
  })

  const handleAction = (runner) => {
    const { allErrors, firstBadStep } = validateAll(form)
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      if (firstBadStep !== null) setStep(firstBadStep)
      return
    }
    runner(buildPayload())
  }

  const monthlyEst = estimateMonthlyPayment(form.loanamount, form.interestrate, form.loanterm)
  const selectedModel = MODEL_OPTIONS.find((m) => m.value === form.model_name)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Wizard Column */}
      <div className="lg:col-span-8 surface-panel">
        {/* Step Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-[13px] font-medium text-ink-muted mb-3">
            <span>
              Step {step + 1} of {STEPS.length}: <strong className="text-ink">{STEPS[step].title}</strong>
            </span>
            <span className="tabular-nums">{Math.round(((step + 1) / STEPS.length) * 100)}% complete</span>
          </div>

          <div className="w-full h-1.5 bg-subtle rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-accent rounded-full transition-[width] duration-300"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          <ol className="grid grid-cols-4 gap-2" aria-label="Application steps">
            {STEPS.map((s) => {
              const Icon = s.icon
              const isCurrent = s.id === step
              const isDone = s.id < step
              const canJump = s.id <= maxVisited
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => handleStepClick(s.id)}
                    disabled={!canJump}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`w-full flex items-center justify-center sm:justify-start gap-2 px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-[background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isCurrent
                        ? 'border-accent bg-accent-soft text-accent-ink font-semibold'
                        : isDone
                        ? 'border-line bg-surface text-ink hover:bg-subtle cursor-pointer'
                        : canJump
                        ? 'border-line bg-surface text-ink-muted hover:bg-subtle cursor-pointer'
                        : 'border-transparent bg-subtle/60 text-ink-muted/60 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold shrink-0 ${
                        isCurrent
                          ? 'bg-accent text-white dark:text-[#081512]'
                          : isDone
                          ? 'bg-accent/20 text-accent-ink'
                          : 'bg-line text-ink-muted'
                      }`}
                    >
                      {isDone ? <Check size={12} /> : s.id + 1}
                    </span>
                    <span className="hidden sm:inline truncate">{s.short}</span>
                    <Icon size={14} className="sm:hidden shrink-0" />
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Step 1: Personal Info */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-ink">Personal Information</h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Basic demographic details used alongside your financial profile.
              </p>
            </div>

            <FieldWrapper
              id="age"
              label="Applicant Age"
              unit={form.age ? `${form.age} years` : '18 – 100 yrs'}
              helper="Must be between 18 and 100 years old."
              error={errors.age}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease age"
                  onClick={() =>
                    updateField('age', String(Math.max(18, (Number(form.age) || 18) - 1)))
                  }
                  className="p-2.5 rounded-xl border border-line bg-surface hover:bg-subtle text-ink transition-colors"
                >
                  <Minus size={16} />
                </button>
                <input
                  id="age"
                  type="number"
                  min={18}
                  max={100}
                  placeholder="e.g. 35"
                  value={form.age}
                  onChange={(e) => updateField('age', e.target.value)}
                  aria-invalid={Boolean(errors.age)}
                  aria-describedby={errors.age ? 'age-error' : 'age-help'}
                  className={`input-field text-center tabular-nums font-semibold ${
                    errors.age ? 'input-field-error' : ''
                  }`}
                />
                <button
                  type="button"
                  aria-label="Increase age"
                  onClick={() =>
                    updateField('age', String(Math.min(100, (Number(form.age) || 18) + 1)))
                  }
                  className="p-2.5 rounded-xl border border-line bg-surface hover:bg-subtle text-ink transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
              <input
                type="range"
                min={18}
                max={100}
                value={Math.min(100, Math.max(18, Number(form.age) || 18))}
                onChange={(e) => updateField('age', e.target.value)}
                aria-label="Applicant age slider"
                className="lg-slider mt-3"
              />
            </FieldWrapper>

            <RadioGroup
              label="Highest Education Level"
              name="education"
              value={form.education}
              onChange={(val) => updateField('education', val)}
              options={EDUCATION_OPTIONS}
              columns={4}
              error={errors.education}
              helper="Select the highest level of formal education completed."
            />

            <RadioGroup
              label="Marital Status"
              name="maritalstatus"
              value={form.maritalstatus}
              onChange={(val) => updateField('maritalstatus', val)}
              options={MARITAL_OPTIONS}
              columns={3}
              error={errors.maritalstatus}
            />

            <RadioGroup
              label="Do you have financial dependents?"
              name="hasdependents"
              value={form.hasdependents}
              onChange={(val) => updateField('hasdependents', val)}
              options={YES_NO_OPTIONS}
              columns={2}
              error={errors.hasdependents}
              helper="Children or family members who rely on your income."
            />
          </div>
        )}

        {/* Step 2: Income & Employment */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-ink">Income & Employment</h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Your earnings stability and existing monthly debt obligations.
              </p>
            </div>

            <RadioGroup
              label="Employment Status"
              name="employmenttype"
              value={form.employmenttype}
              onChange={(val) => updateField('employmenttype', val)}
              options={EMPLOYMENT_OPTIONS}
              columns={2}
              error={errors.employmenttype}
            />

            <FieldWrapper
              id="monthsemployed"
              label="Time in Current Employment"
              unit={
                form.monthsemployed !== '' && !Number.isNaN(Number(form.monthsemployed))
                  ? `${form.monthsemployed} mos (${(Number(form.monthsemployed) / 12).toFixed(1)} yrs)`
                  : 'months'
              }
              helper="Enter 0 if currently unemployed."
              error={errors.monthsemployed}
            >
              <input
                id="monthsemployed"
                type="number"
                min={0}
                placeholder="e.g. 36"
                value={form.monthsemployed}
                onChange={(e) => updateField('monthsemployed', e.target.value)}
                aria-invalid={Boolean(errors.monthsemployed)}
                className={`input-field tabular-nums ${errors.monthsemployed ? 'input-field-error' : ''}`}
              />
              <input
                type="range"
                min={0}
                max={240}
                value={Math.min(240, Math.max(0, Number(form.monthsemployed) || 0))}
                onChange={(e) => updateField('monthsemployed', e.target.value)}
                aria-label="Months employed slider"
                className="lg-slider mt-3"
              />
            </FieldWrapper>

            <FieldWrapper
              id="income"
              label="Annual Gross Income (USD)"
              unit={
                form.income !== '' && !Number.isNaN(Number(form.income))
                  ? `$${Number(form.income).toLocaleString()} / yr`
                  : 'USD / yr'
              }
              helper="Total pre-tax yearly earnings (model trained on USD values, e.g. $60,000)."
              error={errors.income}
            >
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-muted">
                  $
                </span>
                <input
                  id="income"
                  type="number"
                  min={0}
                  step={500}
                  placeholder="e.g. 60000"
                  value={form.income}
                  onChange={(e) => updateField('income', e.target.value)}
                  aria-invalid={Boolean(errors.income)}
                  className={`input-field pl-8 tabular-nums ${errors.income ? 'input-field-error' : ''}`}
                />
              </div>
              <input
                type="range"
                min={0}
                max={200000}
                step={1000}
                value={Math.min(200000, Math.max(0, Number(form.income) || 0))}
                onChange={(e) => updateField('income', e.target.value)}
                aria-label="Annual income slider"
                className="lg-slider mt-3"
              />
            </FieldWrapper>

            <FieldWrapper
              id="dti_ratio"
              label="Debt-to-Income (DTI) Ratio"
              unit={
                form.dti_ratio !== '' && !Number.isNaN(Number(form.dti_ratio))
                  ? `${Math.round(Number(form.dti_ratio) * 100)}% of income`
                  : '0.00 – 1.00'
              }
              helper="Share of monthly gross income going toward debt payments (0.35 = 35%). Lower is healthier."
              error={errors.dti_ratio}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input
                  id="dti_ratio"
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  placeholder="e.g. 0.35"
                  value={form.dti_ratio}
                  onChange={(e) => updateField('dti_ratio', e.target.value)}
                  aria-invalid={Boolean(errors.dti_ratio)}
                  className={`input-field tabular-nums ${errors.dti_ratio ? 'input-field-error' : ''}`}
                />
                <div className="sm:col-span-2">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={Math.min(1, Math.max(0, Number(form.dti_ratio) || 0))}
                    onChange={(e) => updateField('dti_ratio', e.target.value)}
                    aria-label="DTI ratio slider"
                    className="lg-slider"
                  />
                  <div className="flex justify-between text-[12px] text-ink-muted mt-1">
                    <span>0% (No debt)</span>
                    <span>36% (Healthy)</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </FieldWrapper>
          </div>
        )}

        {/* Step 3: Loan Details */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-ink">Loan Details</h2>
              <p className="text-sm text-ink-muted mt-0.5">
                How much you plan to borrow, for what purpose, and at what terms.
              </p>
            </div>

            <RadioGroup
              label="Loan Purpose"
              name="loanpurpose"
              value={form.loanpurpose}
              onChange={(val) => updateField('loanpurpose', val)}
              options={LOAN_PURPOSE_OPTIONS}
              columns={5}
              error={errors.loanpurpose}
            />

            <FieldWrapper
              id="loanamount"
              label="Requested Loan Amount (USD)"
              unit={
                form.loanamount !== '' && !Number.isNaN(Number(form.loanamount))
                  ? `$${Number(form.loanamount).toLocaleString()}`
                  : 'min $1,000'
              }
              helper="Minimum loan amount is $1,000."
              error={errors.loanamount}
            >
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-muted">
                  $
                </span>
                <input
                  id="loanamount"
                  type="number"
                  min={1000}
                  step={500}
                  placeholder="e.g. 50000"
                  value={form.loanamount}
                  onChange={(e) => updateField('loanamount', e.target.value)}
                  aria-invalid={Boolean(errors.loanamount)}
                  className={`input-field pl-8 tabular-nums ${errors.loanamount ? 'input-field-error' : ''}`}
                />
              </div>
              <input
                type="range"
                min={1000}
                max={300000}
                step={1000}
                value={Math.min(300000, Math.max(1000, Number(form.loanamount) || 1000))}
                onChange={(e) => updateField('loanamount', e.target.value)}
                aria-label="Loan amount slider"
                className="lg-slider mt-3"
              />
            </FieldWrapper>

            <FieldWrapper
              id="loanterm"
              label="Repayment Term"
              unit={
                form.loanterm !== '' && !Number.isNaN(Number(form.loanterm))
                  ? `${form.loanterm} mos (${(Number(form.loanterm) / 12).toFixed(1)} yrs)`
                  : '6 – 360 months'
              }
              helper="Choose a common term preset or enter between 6 and 360 months."
              error={errors.loanterm}
            >
              <div className="flex flex-wrap gap-2 mb-2.5">
                {LOAN_TERM_PRESETS.map((preset) => {
                  const active = Number(form.loanterm) === preset
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateField('loanterm', String(preset))}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                        active
                          ? 'border-accent bg-accent-soft text-accent-ink'
                          : 'border-line bg-surface text-ink-muted hover:text-ink hover:bg-subtle'
                      }`}
                    >
                      {preset} mos ({preset / 12} yr{preset > 12 ? 's' : ''})
                    </button>
                  )
                })}
              </div>
              <input
                id="loanterm"
                type="number"
                min={6}
                max={360}
                placeholder="e.g. 36"
                value={form.loanterm}
                onChange={(e) => updateField('loanterm', e.target.value)}
                aria-invalid={Boolean(errors.loanterm)}
                className={`input-field tabular-nums ${errors.loanterm ? 'input-field-error' : ''}`}
              />
            </FieldWrapper>

            <FieldWrapper
              id="interestrate"
              label="Annual Interest Rate"
              unit={form.interestrate !== '' ? `${form.interestrate}% APR` : '0.0 – 30.0%'}
              helper="Expected annual percentage rate (0% to 30%)."
              error={errors.interestrate}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div className="relative">
                  <input
                    id="interestrate"
                    type="number"
                    min={0}
                    max={30}
                    step={0.1}
                    placeholder="e.g. 10.5"
                    value={form.interestrate}
                    onChange={(e) => updateField('interestrate', e.target.value)}
                    aria-invalid={Boolean(errors.interestrate)}
                    className={`input-field pr-8 tabular-nums ${errors.interestrate ? 'input-field-error' : ''}`}
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-muted">
                    %
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={0.25}
                    value={Math.min(30, Math.max(0, Number(form.interestrate) || 0))}
                    onChange={(e) => updateField('interestrate', e.target.value)}
                    aria-label="Interest rate slider"
                    className="lg-slider"
                  />
                </div>
              </div>
            </FieldWrapper>
          </div>
        )}

        {/* Step 4: Credit History & Model */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-ink">Credit History & Model</h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Credit standing, existing obligations, and which model to evaluate.
              </p>
            </div>

            <FieldWrapper
              id="creditscore"
              label="Credit Score"
              unit={
                form.creditscore !== '' && !Number.isNaN(Number(form.creditscore))
                  ? `${form.creditscore} · ${getCreditBand(form.creditscore)}`
                  : '300 – 850'
              }
              helper="Standard FICO-style range from 300 (poor) to 850 (excellent)."
              error={errors.creditscore}
            >
              <input
                id="creditscore"
                type="number"
                min={300}
                max={850}
                placeholder="e.g. 650"
                value={form.creditscore}
                onChange={(e) => updateField('creditscore', e.target.value)}
                aria-invalid={Boolean(errors.creditscore)}
                className={`input-field tabular-nums ${errors.creditscore ? 'input-field-error' : ''}`}
              />
              <input
                type="range"
                min={300}
                max={850}
                value={Math.min(850, Math.max(300, Number(form.creditscore) || 300))}
                onChange={(e) => updateField('creditscore', e.target.value)}
                aria-label="Credit score slider"
                className="lg-slider mt-3"
              />
              <div className="flex justify-between text-[12px] text-ink-muted mt-1">
                <span>300 (Poor)</span>
                <span>670 (Good)</span>
                <span>850 (Excellent)</span>
              </div>
            </FieldWrapper>

            <FieldWrapper
              id="numcreditlines"
              label="Open Credit Lines"
              unit="accounts"
              helper="Total active credit cards, auto loans, or credit accounts."
              error={errors.numcreditlines}
            >
              <div className="flex items-center gap-3 max-w-xs">
                <button
                  type="button"
                  aria-label="Decrease credit lines"
                  onClick={() =>
                    updateField(
                      'numcreditlines',
                      String(Math.max(0, (Number(form.numcreditlines) || 0) - 1))
                    )
                  }
                  className="p-2.5 rounded-xl border border-line bg-surface hover:bg-subtle text-ink transition-colors"
                >
                  <Minus size={16} />
                </button>
                <input
                  id="numcreditlines"
                  type="number"
                  min={0}
                  placeholder="e.g. 3"
                  value={form.numcreditlines}
                  onChange={(e) => updateField('numcreditlines', e.target.value)}
                  aria-invalid={Boolean(errors.numcreditlines)}
                  className={`input-field text-center tabular-nums font-semibold ${
                    errors.numcreditlines ? 'input-field-error' : ''
                  }`}
                />
                <button
                  type="button"
                  aria-label="Increase credit lines"
                  onClick={() =>
                    updateField('numcreditlines', String((Number(form.numcreditlines) || 0) + 1))
                  }
                  className="p-2.5 rounded-xl border border-line bg-surface hover:bg-subtle text-ink transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </FieldWrapper>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <RadioGroup
                label="Existing Mortgage?"
                name="hasmortgage"
                value={form.hasmortgage}
                onChange={(val) => updateField('hasmortgage', val)}
                options={YES_NO_OPTIONS}
                columns={2}
                error={errors.hasmortgage}
              />
              <RadioGroup
                label="Co-Signer on Loan?"
                name="hascosigner"
                value={form.hascosigner}
                onChange={(val) => updateField('hascosigner', val)}
                options={YES_NO_OPTIONS}
                columns={2}
                error={errors.hascosigner}
              />
            </div>

            <FieldWrapper
              id="model_name"
              label="Prediction Model"
              helper={selectedModel?.note}
            >
              <select
                id="model_name"
                value={form.model_name}
                onChange={(e) => updateField('model_name', e.target.value)}
                className="input-field font-medium"
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </FieldWrapper>
          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button type="button" onClick={handleBack} className="btn-secondary">
                <ArrowLeft size={16} />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="btn-secondary text-ink-muted hover:text-ink"
              title="Reset all fields to defaults"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {step < STEPS.length - 1 ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                Continue
                <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleAction(onSubmitAll)}
                  disabled={loading}
                  className="btn-secondary"
                >
                  <GitCompare size={16} />
                  Compare all 4
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(onSubmit)}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Checking loan...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={17} />
                      Check my loan
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Live Application Snapshot Sidebar */}
      <aside className="lg:col-span-4 surface-panel lg:sticky lg:top-24">
        <h3 className="text-base font-semibold text-ink">Application Snapshot</h3>
        <p className="text-[13px] text-ink-muted mt-0.5 mb-5">
          Live summary of values that will be evaluated.
        </p>

        <dl className="divide-y divide-line text-sm">
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">Applicant</dt>
            <dd className="font-medium text-ink text-right tabular-nums">
              {form.age || '—'} yrs · {form.maritalstatus}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">Employment</dt>
            <dd className="font-medium text-ink text-right">
              {form.employmenttype}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">Annual Income</dt>
            <dd className="font-semibold text-ink text-right tabular-nums">
              {form.income !== '' && !Number.isNaN(Number(form.income))
                ? `$${Number(form.income).toLocaleString()}`
                : '—'}
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">Loan Request</dt>
            <dd className="font-semibold text-ink text-right tabular-nums">
              {form.loanamount !== '' && !Number.isNaN(Number(form.loanamount))
                ? `$${Number(form.loanamount).toLocaleString()}`
                : '—'}{' '}
              <span className="font-normal text-ink-muted">({form.loanpurpose})</span>
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">Term & Rate</dt>
            <dd className="font-medium text-ink text-right tabular-nums">
              {form.loanterm || '—'} mos @ {form.interestrate || '—'}%
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">Credit Score</dt>
            <dd className="font-semibold text-ink text-right tabular-nums">
              {form.creditscore || '—'}{' '}
              <span className="font-normal text-ink-muted">
                {getCreditBand(form.creditscore) ? `(${getCreditBand(form.creditscore)})` : ''}
              </span>
            </dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-ink-muted">DTI Ratio</dt>
            <dd className="font-medium text-ink text-right tabular-nums">
              {form.dti_ratio !== '' && !Number.isNaN(Number(form.dti_ratio))
                ? `${Math.round(Number(form.dti_ratio) * 100)}%`
                : '—'}
            </dd>
          </div>
        </dl>

        {monthlyEst !== null && (
          <div className="mt-5 pt-4 border-t border-line">
            <p className="text-[13px] text-ink-muted">Estimated monthly installment</p>
            <p className="text-2xl font-display font-semibold text-ink tabular-nums mt-0.5">
              ${Math.round(monthlyEst).toLocaleString()}
              <span className="text-sm font-sans font-normal text-ink-muted"> / month</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}
