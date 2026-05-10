import { useGameStore } from '../store/gameStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { OpponentRow, PlayerPanel } from './PlayerSeat.jsx'
import PokerTable from './PokerTable.jsx'
import Controls from './Controls.jsx'
import GameInfo from './GameInfo.jsx'
import Confetti from './Confetti.jsx'

function formatAnnouncement(ann, t) {
  if (!ann) return ''
  if (typeof ann === 'string') return ann
  switch (ann.type) {
    case 'win': return `${ann.names} ${t('wins')} ${ann.pot} — ${t.hand(ann.handName)}`
    case 'gameOver': return `${ann.name} ${t('winsTheGame')}`
    case 'outOfChips': return t('ranOutOfChips')
    case 'rebuy': return `Rebuy! +${ann.amount} (${ann.remaining} ${t('rebuysRemaining')})`
    default: return ''
  }
}

export default function Table() {
  const announcement = useGameStore(s => s.announcement)
  const gameOver = useGameStore(s => s.gameOver)
  const showRebuy = useGameStore(s => s.showRebuy)
  const rebuy = useGameStore(s => s.rebuy)
  const rebuysUsed = useGameStore(s => s.rebuysUsed)
  const showConfetti = useGameStore(s => s.showConfetti)
  const phase = useGameStore(s => s.phase)
  const t = useI18nStore(s => s.t)

  const isShowdown = phase === 'showdown'

  return (
    <div className="game-viewport min-h-[100dvh] w-full flex flex-col items-center bg-[var(--color-bg-primary)]
                    overflow-x-hidden overflow-y-auto animate-fade-in relative">
      {showConfetti && <Confetti />}
      {/* Top bar */}
      <GameInfo />

      {/* Main game area — 3 rows: opponents / table / player+controls */}
      <div className="flex-1 flex flex-col justify-center items-center w-full max-w-6xl min-h-0 px-2 sm:px-4 lg:px-6 gap-[clamp(0.35rem,1.3dvh,0.8rem)]">

        {/* TOP: Opponents */}
        <div className="game-rail flex-none h-[clamp(6.25rem,16dvh,10rem)] md:h-[clamp(7.75rem,20dvh,12rem)] flex items-end justify-center pb-[clamp(0.25rem,1dvh,0.65rem)]">
          <OpponentRow />
        </div>

        {/* MIDDLE: Table — fixed aspect ratio, doesn't grow */}
        <div className="game-table-shell flex-shrink-0 relative px-1 sm:px-3">
          <PokerTable />

          {/* Announcement overlaid on table — only during showdown */}
          {announcement && isShowdown && !gameOver && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[calc(100vw-2rem)] max-w-[min(38rem,calc(100vw-2rem))]">
              <div className="px-6 py-2.5 rounded-full bg-[var(--color-bg-surface)]/95 backdrop-blur-sm
                              border border-[var(--color-accent-warm)]/40
                              text-sm text-[var(--color-accent)] font-medium animate-pop-in animate-gold-shimmer
                              text-center whitespace-normal sm:whitespace-nowrap">
                {formatAnnouncement(announcement, t)}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM: Controls + Player */}
        <div className="game-rail flex-none flex flex-col md:flex-row items-center justify-center gap-[clamp(0.45rem,1.35dvh,0.75rem)] pb-[clamp(0.5rem,1.4dvh,0.8rem)] pt-[clamp(0.25rem,0.8dvh,0.5rem)] min-h-[clamp(9.25rem,22dvh,13rem)] md:min-h-[clamp(6.5rem,17dvh,8.5rem)] relative z-20">
          <Controls />
          <PlayerPanel />
        </div>
      </div>

      {/* Rebuy Modal */}
      {showRebuy && (
        <div className="absolute inset-0 bg-[var(--color-overlay)] backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="flex flex-col items-center gap-5 bg-[var(--color-bg-surface)] p-8 rounded-3xl
                          border border-[var(--color-border)] shadow-2xl animate-pop-in max-w-xs mx-4">
            <div className="text-4xl">💸</div>
            <h2 className="text-xl font-light text-[var(--color-text-primary)] text-center">{t('rebuyTitle')}</h2>
            <p className="text-sm text-[var(--color-text-secondary)] text-center">
              {t('rebuyDesc')}<br/>
              <span className="text-[var(--color-text-muted)]">
                {3 - rebuysUsed} {t('rebuysRemaining')}
              </span>
            </p>
            <div className="flex gap-3 w-full">
              <button
                onClick={() => { useGameStore.setState({ showRebuy: false, gameOver: true, announcement: { type: 'outOfChips' } }) }}
                className="flex-1 py-3 rounded-xl border border-[var(--color-border)] bg-transparent
                           text-sm text-[var(--color-text-secondary)] font-medium
                           hover:bg-[var(--color-bg-elevated)] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                {t('quit')}
              </button>
              <button
                onClick={rebuy}
                className="flex-1 py-3 rounded-xl bg-[var(--color-accent)] text-black
                           text-sm font-medium hover:scale-105 active:scale-95
                           transition-transform duration-200 cursor-pointer"
              >
                {t('rebuy')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
