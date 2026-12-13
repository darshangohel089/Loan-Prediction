const MODELS = [
  {
    name: 'Logistic Regression',
    accuracy: '88.59%',
    description:
      'Estimates how likely a borrower is to pay back based on a weighted score of all details. Has the highest overall accuracy.',
    hyperparams: 'Default scikit-learn settings, max_iter=1000',
  },
  {
    name: 'Decision Tree',
    accuracy: '80.25%',
    description:
      'Follows a series of simple Yes/No rules to sort loans. Catches more risky loans than any other model.',
    hyperparams: 'random_state=42, default depth',
  },
  {
    name: 'K-Nearest Neighbors (k=5)',
    accuracy: '87.57%',
    description:
      'Looks at the 5 most similar past loans in the dataset and checks whether those borrowers paid back on time.',
    hyperparams: 'n_neighbors=5',
  },
  {
    name: 'Naive Bayes (Gaussian)',
    accuracy: '88.54%',
    description:
      'Uses probability across each detail to predict risk. Very careful before flagging a loan as high risk.',
    hyperparams: 'GaussianNB, default priors',
  },
]

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
          About LoanGuard
        </h1>
        <p className="text-base text-ink-muted mt-2">
          How our loan check tool works and what the prediction models do.
        </p>
      </div>

      <section className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-2">What This App Does</h2>
        <p className="text-sm text-ink-muted leading-relaxed max-w-prose">
          LoanGuard helps everyday borrowers and loan officers check if a loan application looks
          safe or risky. It uses 4 machine learning models trained on 255,347 real loan records
          across 16 simple details like age, pay, loan size, and credit score.
        </p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ['255,347', 'Loan Records'],
            ['16', 'Details'],
            ['4', 'Models'],
            ['80 / 20', 'Train / Test'],
          ].map(([val, label]) => (
            <div key={label} className="rounded-xl bg-canvas border border-line/70 p-3.5 text-center">
              <p className="font-display text-2xl font-bold text-ink tabular-nums">{val}</p>
              <p className="text-[13px] text-ink-muted mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-panel">
        <h2 className="text-lg font-semibold text-ink mb-4">The 4 Prediction Models</h2>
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
        <h2 className="text-lg font-semibold text-ink mb-4">Built With</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-ink-muted">
          <div>
            <p className="font-semibold text-ink mb-2">Backend</p>
            <ul className="space-y-1.5">
              <li>Python & FastAPI</li>
              <li>scikit-learn (LR, DT, KNN, NB)</li>
              <li>pandas & NumPy</li>
              <li>SQLite + SQLAlchemy (saved history)</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-ink mb-2">Frontend</p>
            <ul className="space-y-1.5">
              <li>React 18 + Vite</li>
              <li>Tailwind CSS with light & dark mode</li>
              <li>Recharts for clear charts</li>
              <li>Axios & React Router</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
