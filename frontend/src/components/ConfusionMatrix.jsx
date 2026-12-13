export default function ConfusionMatrix({ matrix, labels = ['No Default', 'Default'] }) {
  if (!matrix || !matrix.length) return null

  const [[tn, fp], [fn, tp]] = matrix
  const total = tn + fp + fn + tp

  const cells = [
    {
      label: 'True Negative',
      value: tn,
      bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800',
      text: 'text-emerald-800 dark:text-emerald-300',
    },
    {
      label: 'False Positive',
      value: fp,
      bg: 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800',
      text: 'text-red-800 dark:text-red-300',
    },
    {
      label: 'False Negative',
      value: fn,
      bg: 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800',
      text: 'text-red-800 dark:text-red-300',
    },
    {
      label: 'True Positive',
      value: tp,
      bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800',
      text: 'text-emerald-800 dark:text-emerald-300',
    },
  ]

  return (
    <div className="mt-3">
      <div className="flex justify-center mb-1.5">
        <div className="w-16 sm:w-20 shrink-0" />
        <div className="flex-1 text-center">
          <p className="text-[13px] text-ink-muted font-medium mb-1">Predicted</p>
          <div className="grid grid-cols-2 gap-2">
            {labels.map((l) => (
              <p key={l} className="text-xs font-semibold text-ink text-center">
                {l}
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="flex">
        <div className="flex items-center justify-end w-16 sm:w-20 pr-2 shrink-0">
          <p className="text-[13px] text-ink-muted font-medium -rotate-90 whitespace-nowrap">
            Actual
          </p>
        </div>

        <div className="flex-1">
          <div className="grid grid-cols-2 gap-2">
            {cells.map(({ label, value, bg, text }) => (
              <div key={label} className={`${bg} border rounded-xl p-3 text-center`}>
                <p className={`text-lg font-bold tabular-nums ${text}`}>
                  {value.toLocaleString()}
                </p>
                <p className={`text-xs font-medium ${text}`}>{label}</p>
                <p className="text-[12px] text-ink-muted tabular-nums mt-0.5">
                  {((value / total) * 100).toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
