import { useState, useEffect } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { useI18nStore } from '../store/i18nStore.js'

export default function Controls() {
  const processAction = useGameStore(s => s.processAction)
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex)
  const players = useGameStore(s => s.players)
  const currentBet = useGameStore(s => s.currentBet)
  const isProcessing = useGameStore(s => s.isProcessing)
  const phase = useGameStore(s => s.phase)
  const pot = useGameStore(s => s.pot)
  const gameOver = useGameStore(s => s.gameOver)
  const startGame = useGameStore(s => s.startGame)
  const startHand = useGameStore(s => s.startHand)
  const t = useI18nStore(s => s.t)

  const player = players[0]
  const isMyTurn = currentPlayerIndex === 0 && !isProcessing && phase !== 'showdown' && phase !== 'dealing'
  const toCall = Math.min(currentBet - player.bet, player.chips)
  const canRaise = player.chips > toCall

  const minRaise = Math.max(currentBet - player.bet + 20, 40)
  const maxRaise = player.chips

  const [raiseAmount, setRaiseAmount] = useState(minRaise)
  const [showSlider, setShowSlider] = useState(false)

  useEffect(() => {
    if (minRaise > maxRaise) {
      setRaiseAmount(maxRaise)
    } else {
      setRaiseAmount(Math.min(Math.max(minRaise, Math.floor(pot * 0.5)), maxRaise))
    }
  }, [minRaise, maxRaise, pot])

  const visible = isMyTurn && !player.folded
  const showNextHand = phase === 'showdown' && !gameOver
  const showNewGame = gameOver

  const confirmRaise = () => {
    processAction('raise', raiseAmount)
    setShowSlider(false)
  }

  const confirmAllIn = () => {
    processAction('raise', player.chips)
    setShowSlider(false)
  }

  useEffect(() => {
    if (!isMyTurn) setShowSlider(false)
  }, [isMyTurn])

  useEffect(() => {
    const handleKey = (e) => {
      if (!visible) return
      if (e.target.tagName === 'INPUT') return
      switch (e.key.toLowerCase()) {
        case 'f':
          processAction('fold')
          break
        case 'c':
          if (toCall === 0) processAction('check')
          else processAction('call')
          break
        case 'r':
          if (!canRaise) return
          if (showSlider) confirmRaise()
          else setShowSlider(true)
          break
        case 'escape':
          setShowSlider(false)
          break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  // "Next hand" / "New Game" button for showdown/game-over
  if (showNextHand || showNewGame) {
    return (
      <div className="w-full md:max-w-[620px] px-2 sm:px-4 relative z-40">
        <button
          onClick={showNewGame ? startGame : startHand}
          className="w-full min-h-12 py-3 sm:py-4 rounded-2xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]
                     text-base text-[var(--color-text-primary)] font-medium
                     hover:bg-[var(--color-bg-surface)] active:scale-[0.98]
                     transition-all duration-200 cursor-pointer animate-pop-in"
        >
          {showNewGame ? t('newGame') : t('nextHand')}
        </button>
      </div>
    )
  }

  return (
    <div className="w-full md:max-w-[620px] px-2 sm:px-4 relative z-40">
      {/* Slider panel */}
      {showSlider && visible && canRaise && (
        <div className="absolute bottom-full left-2 right-2 sm:left-4 sm:right-4 mb-2 p-3 sm:p-4 rounded-2xl bg-[var(--color-bg-surface)]
                        border border-[var(--color-border)] shadow-[0_8px_32px_rgba(0,0,0,0.5)] animate-pop-in">
          {/* Slider */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[var(--color-text-muted)] w-8">{minRaise}</span>
            <input
              type="range"
              min={minRaise}
              max={maxRaise}
              value={raiseAmount}
              onChange={e => setRaiseAmount(Number(e.target.value))}
              className="flex-1 h-2 rounded-full appearance-none cursor-pointer
                         bg-[var(--color-bg-elevated)] accent-[var(--color-accent)]"
            />
            <span className="text-[10px] text-[var(--color-text-muted)] w-8 text-right">{maxRaise}</span>
          </div>

          {/* Confirm buttons */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={confirmRaise}
              className="flex-1 py-2.5 rounded-xl bg-[var(--color-accent)] text-black text-sm font-semibold
                         active:scale-95 transition-transform duration-200 cursor-pointer
                         shadow-[0_2px_8px_rgba(255,224,102,0.3)]"
            >
              {t('raise')} {raiseAmount}
            </button>
            <button
              onClick={confirmAllIn}
              className="px-5 py-2.5 rounded-xl border border-[var(--color-danger)]/40 bg-[var(--color-bg-elevated)]
                         text-sm text-[var(--color-danger)] font-medium
                         active:scale-95 transition-transform duration-200 cursor-pointer"
            >
              {t('allIn')}
            </button>
          </div>
        </div>
      )}

      {/* Main buttons */}
      <div className={`grid ${canRaise ? 'grid-cols-[minmax(4.25rem,0.8fr)_minmax(0,2fr)_minmax(4.75rem,1fr)]' : 'grid-cols-[minmax(4.25rem,0.8fr)_minmax(0,3fr)]'} items-center gap-2 transition-all duration-300
                      ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
        {/* Fold — ghost, muted danger color, narrower */}
        <button
          onClick={() => processAction('fold')}
          className="min-h-12 px-2 py-3 rounded-xl border border-[var(--color-danger)]/20
                     text-sm text-[var(--color-danger)]/60 font-medium
                     hover:border-[var(--color-danger)]/40 hover:text-[var(--color-danger)]
                     active:scale-95 transition-all duration-200 cursor-pointer"
        >
          {t('fold')}
        </button>

        {/* Call/Check — primary, larger, dominant */}
        <button
          onClick={() => {
            if (toCall === 0) processAction('check')
            else processAction('call')
          }}
          className="min-h-12 min-w-0 px-2 py-3 rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border-hover)]
                     text-sm text-[var(--color-text-primary)] font-semibold
                     hover:bg-[var(--color-bg-surface)] hover:border-[var(--color-text-muted)]
                     active:scale-[0.97] transition-all duration-200 cursor-pointer"
        >
          {toCall === 0
            ? t('check')
            : toCall >= player.chips
              ? `${t('allIn')} ${player.chips}`
              : `${t('call')} ${toCall}`}
        </button>

        {/* Raise — accent border, shows preview amount */}
        {canRaise && (
          <button
            onClick={() => setShowSlider(!showSlider)}
            className={`min-h-12 rounded-xl border flex flex-col items-center justify-center
                       text-sm font-semibold
                       active:scale-95 transition-all duration-200 cursor-pointer
                       ${showSlider
                         ? 'bg-[var(--color-accent)]/10 border-[var(--color-accent)] text-[var(--color-accent)]'
                         : 'border-[var(--color-accent)]/40 text-[var(--color-accent)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)]/5'}`}
          >
            <span>{t('raise')}</span>
            <span className={`text-[10px] font-normal opacity-60 ${showSlider ? 'invisible' : ''}`}>{raiseAmount}</span>
          </button>
        )}
      </div>
    </div>
  )
}
