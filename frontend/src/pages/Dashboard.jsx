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
      {/* Opening Section */}
      <section className="border-b border-line bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.1]">
              Check if a loan is safe to approve.
            </h1>
            <p className="text-base sm:text-lg text-ink-muted mt-4 max-w-2xl leading-relaxed">
              Answer a few simple questions in 4 easy steps to see if a borrower is likely to pay
              back their loan on time.
            </p>
            <div className="mt-7">
              <Link to="/predict" className="btn-primary text-base px-7 py-3.5">
                Start loan check
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Key Figures */}
        <section aria-label="Quick numbers">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Past Loan Records', value: '255,347', detail: 'Real loan data' },
              { label: 'Prediction Models', value: '4', detail: 'LR · DT · KNN · NB' },
              { label: 'Best Accuracy', value: '88.59%', detail: 'Logistic Regression' },
              { label: 'Saved Checks', value: String(historyCount), detail: 'Past predictions' },
            ].map((item) => (
              <div key={item.label} className="surface-panel p-5 sm:p-6">
                <p className="text-sm text-ink-muted">{item.label}</p>
                <p className="font-display text-3xl font-bold text-ink tabular-nums mt-1">
                  {item.value}
                </p>
                <p className="text-[13px] text-ink-muted mt-1">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Navigation Shortcuts */}
        <section aria-label="What you can do">
          <h2 className="text-lg font-semibold text-ink mb-4">Quick Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                to: '/predict',
                icon: ShieldCheck,
                title: 'New Loan Check',
                desc: 'Check a borrower in 4 simple steps.',
              },
              {
                to: '/compare',
                icon: BarChart3,
                title: 'Compare Models',
                desc: 'See how each model scores.',
              },
              {
                to: '/statistics',
                icon: Database,
                title: 'Loan Data',
                desc: 'See what information the models use.',
              },
              {
                to: '/history',
                icon: History,
                title: 'Saved History',
                desc: 'View or remove past checks.',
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
              <h2 className="text-lg font-semibold text-ink">How Each Model Performs</h2>
              <p className="text-sm text-ink-muted">Tested on 51,070 real loan records.</p>
            </div>
            <Link
              to="/compare"
              className="text-sm font-semibold text-accent-ink hover:underline shrink-0"
            >
              See full charts →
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
                  <th className="py-3 pl-3">Pick</th>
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
                          Best overall
                        </span>
                      ) : (
                        <span className="text-[13px] text-ink-muted">Other option</span>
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
              <h3 className="text-base font-semibold text-ink">Safe to Repay (Low Risk)</h3>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                Matches borrowers who paid back their loan on time (about 78% of past loans).
              </p>
            </div>
          </div>
          <div className="surface-panel p-5 flex items-start gap-3.5">
            <AlertTriangle size={20} className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-ink">Risk of Missing Payments (High Risk)</h3>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                Matches borrowers who missed payments or could not repay (about 22% of past loans).
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
