import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const CLASS_DATA = [
  { name: 'No Default (0)', value: 78, fill: '#15803d' },
  { name: 'Default (1)', value: 22, fill: '#b91c1c' },
]

const FEATURE_DATA = [
  { feature: 'Age', type: 'Numeric', range: '18 – 75', example: '35' },
  { feature: 'Income', type: 'Numeric', range: '$1K – $200K', example: '60,000' },
  { feature: 'Loan Amount', type: 'Numeric', range: '$1K – $500K', example: '50,000' },
  { feature: 'Credit Score', type: 'Numeric', range: '300 – 850', example: '650' },
  { feature: 'Months Employed', type: 'Numeric', range: '0 – 120', example: '36' },
  { feature: 'Credit Lines', type: 'Numeric', range: '0 – 10', example: '3' },
  { feature: 'Interest Rate', type: 'Numeric', range: '2% – 25%', example: '10.5%' },
  { feature: 'Loan Term', type: 'Numeric', range: '12 – 60 months', example: '36' },
  { feature: 'DTI Ratio', type: 'Numeric', range: '0.00 – 1.00', example: '0.35' },
  { feature: 'Education', type: 'Categorical', range: '4 classes', example: "Bachelor's" },
  { feature: 'Employment Type', type: 'Categorical', range: '4 classes', example: 'Full-time' },
  { feature: 'Marital Status', type: 'Categorical', range: '3 classes', example: 'Married' },
  { feature: 'Has Mortgage', type: 'Binary', range: 'Yes / No', example: 'No' },
  { feature: 'Has Dependents', type: 'Binary', range: 'Yes / No', example: 'No' },
  { feature: 'Loan Purpose', type: 'Categorical', range: '5 classes', example: 'Home' },
  { feature: 'Has Co-Signer', type: 'Binary', range: 'Yes / No', example: 'No' },
]

const PREPROCESSING_STEPS = [
  { step: '1', action: 'Load CSV', detail: 'Read Loan_default.csv (255,347 rows)' },
  { step: '2', action: 'Drop Duplicates', detail: 'Verified unique records across dataset' },
  { step: '3', action: 'Rename Column', detail: 'DTIRatio → DTI_Ratio' },
  { step: '4', action: 'Drop Identifiers', detail: 'Remove LoanID and index columns' },
  {
    step: '5',
    action: 'Label Encoding',
    detail: 'Encode Education, EmploymentType, MaritalStatus, HasMortgage, HasDependents, LoanPurpose, HasCoSigner',
  },
  { step: '6', action: 'Normalize Names', detail: 'Lowercase all feature column names' },
  { step: '7', action: 'Train-Test Split', detail: '80% train / 20% test (random_state=42)' },
  { step: '8', action: 'StandardScaler', detail: 'Fit on training data, transform both splits' },
]

export default function Statistics() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          Dataset & Feature Statistics
        </h1>
        <p className="text-base text-ink-muted mt-2">
          Overview of the 255,347 historical loan records and preprocessing pipeline.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          ['255,347', 'Total Records'],
          ['16', 'Input Features'],
          ['2', 'Outcome Classes'],
          ['78% / 22%', 'Class Balance'],
        ].map(([val, label]) => (
          <div key={label} className="surface-panel p-5">
            <p className="font-display text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
              {val}
            </p>
            <p className="text-[13px] text-ink-muted mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-panel">
          <h2 className="text-lg font-semibold text-ink mb-4">Outcome Distribution</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={CLASS_DATA}
                cx="50%"
                cy="50%"
                outerRadius={82}
                dataKey="value"
                label={({ value }) => `${value}%`}
              >
                {CLASS_DATA.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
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
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="surface-panel">
          <h2 className="text-lg font-semibold text-ink mb-4">Preprocessing Pipeline</h2>
          <ol className="space-y-3">
            {PREPROCESSING_STEPS.map(({ step, action, detail }) => (
              <li key={step} className="flex gap-3 items-start">
                <span className="shrink-0 w-6 h-6 rounded-full bg-accent-soft text-accent-ink text-xs flex items-center justify-center font-bold mt-0.5 tabular-nums">
                  {step}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{action}</p>
                  <p className="text-[13px] text-ink-muted">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-4">Input Feature Reference</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[13px] font-semibold text-ink-muted">
                <th className="py-3 pr-4">Feature</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Range / Values</th>
                <th className="py-3 pl-3">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {FEATURE_DATA.map(({ feature, type, range, example }) => (
                <tr key={feature} className="hover:bg-subtle/50">
                  <td className="py-3 pr-4 font-semibold text-ink">{feature}</td>
                  <td className="py-3 px-3 text-ink-muted text-[13px]">{type}</td>
                  <td className="py-3 px-3 text-ink-muted text-[13px] tabular-nums">{range}</td>
                  <td className="py-3 pl-3 text-ink text-[13px] tabular-nums">{example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
