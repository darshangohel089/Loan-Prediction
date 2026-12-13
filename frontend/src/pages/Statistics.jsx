import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const CLASS_DATA = [
  { name: 'Paid on time (No Default)', value: 78, fill: '#15803d' },
  { name: 'Missed payments (Default)', value: 22, fill: '#b91c1c' },
]

const FEATURE_DATA = [
  { feature: 'Age', type: 'Number', range: '18 – 75 yrs', example: '35' },
  { feature: 'Yearly Income', type: 'Number', range: '$1K – $200K', example: '60,000' },
  { feature: 'Loan Amount', type: 'Number', range: '$1K – $500K', example: '50,000' },
  { feature: 'Credit Score', type: 'Number', range: '300 – 850', example: '650' },
  { feature: 'Months at Job', type: 'Number', range: '0 – 120 mos', example: '36' },
  { feature: 'Credit Accounts', type: 'Number', range: '0 – 10', example: '3' },
  { feature: 'Interest Rate', type: 'Number', range: '2% – 25%', example: '10.5%' },
  { feature: 'Loan Length', type: 'Number', range: '12 – 60 mos', example: '36' },
  { feature: 'Debt Share (DTI)', type: 'Number', range: '0.00 – 1.00', example: '0.35' },
  { feature: 'Education', type: 'Choice', range: '4 options', example: "Bachelor's" },
  { feature: 'Work Status', type: 'Choice', range: '4 options', example: 'Full-time' },
  { feature: 'Marital Status', type: 'Choice', range: '3 options', example: 'Married' },
  { feature: 'Has Home Loan', type: 'Yes / No', range: 'Yes / No', example: 'No' },
  { feature: 'Has Dependents', type: 'Yes / No', range: 'Yes / No', example: 'No' },
  { feature: 'Loan Purpose', type: 'Choice', range: '5 options', example: 'Home' },
  { feature: 'Has Co-Signer', type: 'Yes / No', range: 'Yes / No', example: 'No' },
]

const PREPROCESSING_STEPS = [
  { step: '1', action: 'Load Loan Records', detail: 'Read all 255,347 rows from Loan_default.csv' },
  { step: '2', action: 'Remove Duplicates', detail: 'Make sure no repeated rows skew the data' },
  { step: '3', action: 'Clean Column Names', detail: 'Standardize column labels so everything matches' },
  { step: '4', action: 'Drop ID Numbers', detail: 'Remove LoanID and row index so only real traits are used' },
  { step: '5', action: 'Convert Text to Numbers', detail: 'Encode options like Education, Work Status, and Yes/No fields' },
  { step: '6', action: 'Split Train & Test', detail: 'Use 80% for learning and 20% for testing accuracy' },
  { step: '7', action: 'Scale Numbers', detail: 'Balance number ranges fairly with StandardScaler' },
]

export default function Statistics() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          Loan Data Overview
        </h1>
        <p className="text-base text-ink-muted mt-2">
          A simple look at the 255,347 past loan records used to train our models.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          ['255,347', 'Loan Records'],
          ['16', 'Details Checked'],
          ['2', 'Loan Outcomes'],
          ['78% / 22%', 'Repaid vs. Missed'],
        ].map(([val, label]) => (
          <div key={label} className="surface-panel p-5">
            <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
              {val}
            </p>
            <p className="text-[13px] text-ink-muted mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-panel">
          <h2 className="text-lg font-semibold text-ink mb-4">How Past Loans Turned Out</h2>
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
          <h2 className="text-lg font-semibold text-ink mb-4">How the Data Is Prepared</h2>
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
        <h2 className="text-lg font-semibold text-ink mb-4">The 16 Details Used for Prediction</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[13px] font-semibold text-ink-muted">
                <th className="py-3 pr-4">Detail</th>
                <th className="py-3 px-3">Input Type</th>
                <th className="py-3 px-3">Typical Values</th>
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
