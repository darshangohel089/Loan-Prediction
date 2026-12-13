const MODELS = [
  {
    name: 'Logistic Regression',
    accuracy: '88.59%',
    description:
      'A linear classifier estimating default probability via the logistic function. Achieves the highest overall accuracy across the test set.',
    hyperparams: 'Default scikit-learn settings, max_iter=1000',
  },
  {
    name: 'Decision Tree',
    accuracy: '80.25%',
    description:
      'A tree-based model splitting on feature thresholds. Delivers the highest recall (23.1%) among all models, identifying more potential defaults.',
    hyperparams: 'random_state=42, default depth',
  },
  {
    name: 'K-Nearest Neighbors (k=5)',
    accuracy: '87.57%',
    description:
      'A distance-based classifier comparing each applicant against the 5 closest historical borrower records.',
    hyperparams: 'n_neighbors=5',
  },
  {
    name: 'Naive Bayes (Gaussian)',
    accuracy: '88.54%',
    description:
      'A probabilistic classifier with the highest precision (66.4%) and conservative default flagging.',
    hyperparams: 'GaussianNB, default priors',
  },
]

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          About LoanGuard
        </h1>
        <p className="text-base text-ink-muted mt-2">
          How the risk scoring models work, what data they were trained on, and system architecture.
        </p>
      </div>

      <section className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-2">Project Overview</h2>
        <p className="text-sm text-ink-muted leading-relaxed max-w-prose">
          LoanGuard is a loan default prediction application trained on 255,347 historical loan
          records across 16 financial and demographic attributes. It helps borrowers and loan
          officers explore how different credit, income, and loan terms affect estimated default
          risk.
        </p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ['255,347', 'Records'],
            ['16', 'Features'],
            ['4', 'ML Models'],
            ['80 / 20', 'Train / Test'],
          ].map(([val, label]) => (
            <div key={label} className="rounded-xl bg-canvas border border-line/70 p-3.5 text-center">
              <p className="font-display text-2xl font-semibold text-ink tabular-nums">{val}</p>
              <p className="text-[13px] text-ink-muted mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-4">Classification Models</h2>
        <div className="divide-y divide-line">
          {MODELS.map((m) => (
            <div key={m.name} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <h3 className="text-base font-semibold text-ink">{m.name}</h3>
                <span className="text-sm font-semibold text-accent-ink tabular-nums">
                  {m.accuracy} accuracy
                </span>
              </div>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">{m.description}</p>
              <p className="text-[13px] text-ink-muted mt-1.5">
                <strong className="text-ink font-medium">Settings:</strong> {m.hyperparams}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-4">Technology Stack</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-ink-muted">
          <div>
            <p className="font-semibold text-ink mb-2">Backend</p>
            <ul className="space-y-1.5">
              <li>Python & FastAPI</li>
              <li>scikit-learn (LR, DT, KNN, NB)</li>
              <li>pandas & NumPy</li>
              <li>SQLite + SQLAlchemy (prediction history)</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-ink mb-2">Frontend</p>
            <ul className="space-y-1.5">
              <li>React 18 + Vite</li>
              <li>Tailwind CSS with custom theme tokens</li>
              <li>Recharts for interactive visual charts</li>
              <li>Axios & React Router</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
