import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Database,
  BarChart3,
  History,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'
import { getHistoryCount } from '../api/axios'

const MODEL_ROWS = [
  ['Logistic Regression', '88.59%', '62.03%', '3.10%', '5.91%', true],
  ['Decision Tree', '80.25%', '19.72%', '23.12%', '21.29%', false],
  ['KNN (k=5)', '87.57%', '32.53%', '7.08%', '11.64%', false],
  ['Naive Bayes', '88.54%', '66.43%', '1.58%', '3.08%', false],
]

export default function Dashboard() {
  const [historyCount, setHistoryCount] = useState('—')

  useEffect(() => {
    getHistoryCount()
      .then((r) => setHistoryCount(r.data.count))
      .catch(() => setHistoryCount('—'))
  }, [])

  return (
    <div>
      {/* Opening Focal Section */}
      <section className="border-b border-line bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-ink leading-[1.08]">
              Clear, transparent loan default risk assessment.
            </h1>
            <p className="text-base sm:text-lg text-ink-muted mt-4 max-w-2xl leading-relaxed">
              Evaluate borrower profiles in four guided steps using models trained on 255,347
              historical loan records.
            </p>
            <div className="mt-7">
              <Link to="/predict" className="btn-primary text-base px-7 py-3.5">
                Check a loan application
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Key Figures */}
        <section aria-label="System summary">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Historical Records', value: '255,347', detail: 'Loan_default.csv' },
              { label: 'Trained Models', value: '4', detail: 'LR · DT · KNN · NB' },
              { label: 'Top Accuracy', value: '88.59%', detail: 'Logistic Regression' },
              { label: 'Saved Assessments', value: String(historyCount), detail: 'Recorded predictions' },
            ].map((item) => (
              <div key={item.label} className="surface-panel p-5 sm:p-6">
                <p className="text-sm text-ink-muted">{item.label}</p>
                <p className="font-display text-3xl font-semibold text-ink tabular-nums mt-1">
                  {item.value}
                </p>
                <p className="text-[13px] text-ink-muted mt-1">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Navigation Shortcuts */}
        <section aria-label="Workspace actions">
          <h2 className="text-lg font-semibold text-ink mb-4">Tools & Reference</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                to: '/predict',
                icon: ShieldCheck,
                title: 'New Risk Check',
                desc: 'Step-by-step borrower evaluation.',
              },
              {
                to: '/compare',
                icon: BarChart3,
                title: 'Compare Models',
                desc: 'Accuracy, recall, and confusion matrices.',
              },
              {
                to: '/statistics',
                icon: Database,
                title: 'Dataset Insights',
                desc: 'Feature ranges and class balance.',
              },
              {
                to: '/history',
                icon: History,
                title: 'Assessment History',
                desc: 'Review or remove past checks.',
              },
            ].map(({ to, icon: Icon, title, desc }) => (
              <Link
                key={to}
                to={to}
                className="group surface-panel p-5 hover:border-accent transition-[border-color,background-color] duration-150 flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="p-2.5 rounded-xl bg-accent-soft text-accent-ink shrink-0">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink group-hover:text-accent-ink transition-colors">
                    {title}
                  </p>
                  <p className="text-[13px] text-ink-muted mt-0.5 leading-snug">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Model Performance Table */}
        <section className="surface-panel">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-ink">Model Performance Summary</h2>
              <p className="text-sm text-ink-muted">
                Benchmarked on the 20% hold-out test split (51,070 records).
              </p>
            </div>
            <Link
              to="/compare"
              className="text-sm font-semibold text-accent-ink hover:underline shrink-0"
            >
              View detailed charts →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[13px] font-semibold text-ink-muted">
                  <th className="py-3 pr-4">Model</th>
                  <th className="py-3 px-3">Accuracy</th>
                  <th className="py-3 px-3">Precision</th>
                  <th className="py-3 px-3">Recall</th>
                  <th className="py-3 px-3">F1-Score</th>
                  <th className="py-3 pl-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line tabular-nums">
                {MODEL_ROWS.map(([name, acc, prec, rec, f1, isBest]) => (
                  <tr
                    key={name}
                    className={isBest ? 'bg-accent-soft/50' : 'hover:bg-subtle/50'}
                  >
                    <td className="py-3 pr-4 font-semibold text-ink">{name}</td>
                    <td className="py-3 px-3 text-ink">{acc}</td>
                    <td className="py-3 px-3 text-ink-muted">{prec}</td>
                    <td className="py-3 px-3 text-ink-muted">{rec}</td>
                    <td className="py-3 px-3 text-ink-muted">{f1}</td>
                    <td className="py-3 pl-3">
                      {isBest ? (
                        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 size={14} />
                          Recommended
                        </span>
                      ) : (
                        <span className="text-[13px] text-ink-muted">Alternative</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Plain-English Outcome Guide */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface-panel p-5 flex items-start gap-3.5">
            <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-ink">Low Risk (No Default)</h3>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                Indicates the borrower profile resembles loans that were repaid on schedule (~78% of
                historical records).
              </p>
            </div>
          </div>
          <div className="surface-panel p-5 flex items-start gap-3.5">
            <AlertTriangle size={20} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-ink">High Risk (Default)</h3>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                Flags profiles matching historical defaults (~22% of dataset) for closer manual
                review by a loan officer.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
