import { useStatsStore } from '../store/statsStore.js'
import { useI18nStore } from '../store/i18nStore.js'

function MiniChart({ data }) {
  if (data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const w = 200
  const h = 60
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * h
    return `${x},${y}`
  }).join(' ')

  const lastValue = data[data.length - 1]
  const color = lastValue >= 0 ? 'var(--color-success)' : 'var(--color-danger)'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[60px]" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Stats({ onClose }) {
  const t = useI18nStore(s => s.t)
  const { handsPlayed, handsWon, totalProfit, profitHistory, biggestPot, actionCounts } = useStatsStore()

  const winRate = handsPlayed > 0 ? Math.round((handsWon / handsPlayed) * 100) : 0
  const totalActions = Object.values(actionCounts).reduce((s, v) => s + v, 0)

  return (
    <div className="fixed inset-0 bg-[var(--color-overlay)] backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
         onClick={onClose}>
      <div className="bg-[var(--color-bg-surface)] rounded-3xl p-6 w-[320px] max-h-[80vh] overflow-y-auto
                      border border-[var(--color-border)] shadow-2xl animate-pop-in"
           onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-medium text-[var(--color-text-primary)]">{t('stats')}</h2>
          <button onClick={onClose}
            className="w-7 h-7 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center
                       text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] cursor-pointer">
            ✕
          </button>
        </div>

        {/* Win rate */}
        <div className="text-center mb-4">
          <div className={`text-3xl font-bold ${totalProfit >= 0 ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
            {totalProfit >= 0 ? '+' : ''}{totalProfit}
          </div>
          <div className="text-xs text-[var(--color-text-muted)] mt-1">{t('totalProfit')}</div>
        </div>

        {/* Profit chart */}
        <div className="mb-4 p-2 rounded-xl bg-[var(--color-bg-elevated)]">
          <MiniChart data={profitHistory} />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center">
            <div className="text-lg font-semibold text-[var(--color-text-primary)]">{handsPlayed}</div>
            <div className="text-[10px] text-[var(--color-text-muted)]">{t('handsPlayed')}</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-[var(--color-text-primary)]">{winRate}%</div>
            <div className="text-[10px] text-[var(--color-text-muted)]">{t('winRate')}</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-[var(--color-text-primary)]">{biggestPot}</div>
            <div className="text-[10px] text-[var(--color-text-muted)]">{t('biggestPot')}</div>
          </div>
        </div>

        {/* Action breakdown */}
        <div className="p-3 rounded-xl bg-[var(--color-bg-elevated)]">
          <div className="text-[11px] text-[var(--color-text-muted)] mb-2">{t('actionBreakdown')}</div>
          {totalActions > 0 && (
            <div className="flex gap-1 h-3 rounded-full overflow-hidden">
              {actionCounts.fold > 0 && (
                <div className="bg-[var(--color-danger)]/60" style={{ flex: actionCounts.fold }} />
              )}
              {actionCounts.check > 0 && (
                <div className="bg-[var(--color-text-muted)]" style={{ flex: actionCounts.check }} />
              )}
              {actionCounts.call > 0 && (
                <div className="bg-[var(--color-accent)]/60" style={{ flex: actionCounts.call }} />
              )}
              {actionCounts.raise > 0 && (
                <div className="bg-[var(--color-success)]/60" style={{ flex: actionCounts.raise }} />
              )}
            </div>
          )}
          <div className="flex justify-between mt-2 text-[10px] text-[var(--color-text-secondary)]">
            <span>{t('fold')} {actionCounts.fold}</span>
            <span>{t('check')} {actionCounts.check}</span>
            <span>{t('call')} {actionCounts.call}</span>
            <span>{t('raise')} {actionCounts.raise}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
