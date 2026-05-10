import Card from './Card.jsx'
import { useGameStore } from '../store/gameStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { evaluateHand } from '../game/evaluator.js'

const AVATARS = [
  { emoji: 'frog', url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Frog/3D/frog_3d.png' },
  { emoji: 'fox', url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Fox/3D/fox_3d.png' },
  { emoji: 'ghost', url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Ghost/3D/ghost_3d.png' },
  { emoji: 'robot', url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Robot/3D/robot_3d.png' },
  { emoji: 'alien', url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Alien/3D/alien_3d.png' },
  { emoji: 'bear', url: 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Bear/3D/bear_3d.png' },
]

export function OpponentRow() {
  const players = useGameStore(s => s.players)
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex)
  const winners = useGameStore(s => s.winners)
  const phase = useGameStore(s => s.phase)
  const dealerIndex = useGameStore(s => s.dealerIndex)
  const sbIndex = useGameStore(s => s.sbIndex)
  const bbIndex = useGameStore(s => s.bbIndex)
  const emotes = useGameStore(s => s.emotes)
  const t = useI18nStore(s => s.t)

  const opponents = players.slice(1)

  return (
    <div className="flex items-end justify-between gap-[clamp(0.25rem,1.2vw,1rem)] px-1 sm:px-2 w-full">
      {opponents.map((player, i) => {
        const actualIndex = i + 1
        const isActive = currentPlayerIndex === actualIndex
        const isWinner = winners.some(w => w.id === player.id)
        const isDealer = dealerIndex === actualIndex
        const isSB = sbIndex === actualIndex
        const isBB = bbIndex === actualIndex
        const showCards = phase === 'showdown'
        const avatar = AVATARS[actualIndex]

        const isEliminated = player.chips <= 0 && player.folded

        return (
          <div
            key={player.id}
            className={`flex flex-col items-center gap-1 min-w-0 flex-1 relative transition-all duration-300
                       ${isEliminated ? 'opacity-20 scale-90'
                         : player.folded ? 'opacity-30'
                         : ''}`}
          >
            {/* Emote bubble */}
            {emotes[player.id] && (
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 animate-emote text-[10px] px-2 py-0.5 rounded-full
                             bg-[var(--color-bg-surface)] border border-[var(--color-border)]
                             text-[var(--color-text-primary)] shadow-sm whitespace-nowrap z-20">
                {t(emotes[player.id])}
              </div>
            )}

            {/* Avatar */}
            <div className={`relative w-[var(--avatar-size)] h-[var(--avatar-size)] rounded-full flex items-center justify-center flex-shrink-0
                            transition-all duration-300
                            ${isWinner ? 'animate-win-pulse ring-2 ring-[var(--color-accent)]' : ''}
                            ${isActive ? 'ring-2 ring-[var(--color-accent)] shadow-[0_0_16px_var(--color-accent-dim)]' : ''}`}>
              <img src={avatar.url} alt={player.name}
                className={`w-[var(--avatar-img-size)] h-[var(--avatar-img-size)] object-contain ${isEliminated ? 'grayscale' : ''}`} />
              {(isDealer || isSB || isBB) && (
                <div className={`absolute -bottom-0.5 -right-0.5 w-[18px] h-[18px] rounded-full
                               flex items-center justify-center text-[9px] font-bold z-10
                               ${isDealer ? 'bg-white text-black'
                                 : isSB ? 'bg-blue-500 text-white'
                                 : 'bg-orange-500 text-white'}`}>
                  {isDealer ? 'D' : isSB ? 'S' : 'B'}
                </div>
              )}
            </div>

            {/* Name */}
            <span className={`max-w-full truncate text-[clamp(0.58rem,1.45vmin,0.875rem)] whitespace-nowrap transition-colors duration-300
                            ${isActive ? 'text-[var(--color-text-primary)] font-medium' : 'text-[var(--color-text-secondary)]'}`}>
              {player.name}
            </span>

            {/* Chips */}
            <span className={`text-[clamp(0.58rem,1.45vmin,0.875rem)] font-medium
                            ${isWinner ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]'}`}>
              {player.chips.toLocaleString()}
            </span>

            {/* Bet amount — fixed height */}
            <div className="h-5 flex items-center justify-center">
              {player.bet > 0 && (
                <span className="px-2 py-0.5 rounded bg-[var(--color-bg-elevated)] text-[10px]
                               text-[var(--color-accent)] font-medium animate-chip-move">
                  {player.bet}
                </span>
              )}
            </div>

            {/* Cards: face-down when hidden, small face-up when showdown */}
            <div className="h-[calc(var(--small-card-h)+2px)] flex items-center justify-center gap-[clamp(0.15rem,0.5vw,0.25rem)]">
              {!isEliminated && player.holeCards.length > 0 && !player.folded && (
                player.holeCards.map((card, ci) => (
                  <Card
                    key={card.id}
                    card={card}
                    faceDown={!showCards}
                    small
                    highlight={isWinner && showCards}
                    delay={showCards ? ci * 60 : actualIndex * 80 + ci * 60}
                  />
                ))
              )}
            </div>

            {/* Action label / thinking indicator — fixed height */}
            <div className="h-4 flex items-center justify-center">
              {isActive && !player.folded ? (
                <div className="animate-thinking flex gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />
                  <span className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />
                  <span className="w-1 h-1 rounded-full bg-[var(--color-accent)]" />
                </div>
              ) : !isActive && player.lastAction && !isEliminated ? (
                <span className={`text-[10px] animate-pop-in whitespace-nowrap
                               ${player.lastAction === 'fold' ? 'text-[var(--color-text-muted)]'
                                 : player.lastAction === 'raise' || player.lastAction === 'bet' ? 'text-[var(--color-accent)]'
                                 : 'text-[var(--color-text-secondary)]'}`}>
                  {t.action(player.lastAction)}
                </span>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function PlayerPanel() {
  const players = useGameStore(s => s.players)
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex)
  const winners = useGameStore(s => s.winners)
  const phase = useGameStore(s => s.phase)
  const communityCards = useGameStore(s => s.communityCards)
  const winningCardIds = useGameStore(s => s.winningCardIds)
  const t = useI18nStore(s => s.t)

  const player = players[0]
  const isActive = currentPlayerIndex === 0
  const isWinner = winners.some(w => w.id === player.id)
  const avatar = AVATARS[0]
  const isShowdown = phase === 'showdown' && winners.length > 0

  let handLabel = ''
  if (phase !== 'idle' && phase !== 'dealing' && phase !== 'preflop' && player.holeCards.length > 0 && communityCards.length > 0) {
    const hand = evaluateHand(player.holeCards, communityCards)
    if (hand) handLabel = t.hand(hand.name)
  }

  return (
    <div className="flex items-center justify-center gap-[clamp(0.5rem,1.8vw,0.75rem)] w-full md:w-auto px-2 sm:px-4">
      {/* Player's cards */}
      <div className={`flex gap-[clamp(0.3rem,0.9vw,0.375rem)] transition-all duration-300
                       ${player.folded ? 'opacity-40 grayscale-[0.5] -rotate-3 scale-95' : ''}`}>
        {player.holeCards.length > 0 ? (
          player.holeCards.map((card, i) => {
            const isDimmed = isShowdown && isWinner && winningCardIds.length > 0 && !winningCardIds.includes(card.id)
            return (
              <Card
                key={card.id}
                card={card}
                faceDown={false}
                highlight={isShowdown && isWinner && winningCardIds.includes(card.id)}
                dimmed={isDimmed}
                delay={i * 100}
              />
            )
          })
        ) : (
          <>
            <div className="w-[var(--player-card-w)] h-[var(--player-card-h)] rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]" />
            <div className="w-[var(--player-card-w)] h-[var(--player-card-h)] rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]" />
          </>
        )}
      </div>

      {/* Info panel — bordered card with hand name, avatar, chips */}
      <div className={`flex min-w-[clamp(6.75rem,18vw,9rem)] flex-col items-center justify-center gap-1.5 px-[clamp(1rem,3vw,1.5rem)] py-3 h-[var(--player-panel-h)] rounded-2xl
                       border border-[var(--color-border)] transition-all duration-300
                       ${isWinner ? 'border-[var(--color-accent)]/40' : ''}
                       ${isActive && !player.folded ? 'border-[var(--color-accent)]/30 animate-pulse-border' : ''}`}>
        {handLabel && (
          <span className="text-xs text-[var(--color-text-secondary)] font-medium">
            {handLabel}
          </span>
        )}
        <img src={avatar.url} alt="You" className="w-[var(--avatar-size)] h-[var(--avatar-size)] object-contain" />
        <span className="text-[clamp(0.75rem,1.9vmin,0.875rem)] font-semibold text-[var(--color-text-primary)]">
          {player.chips.toLocaleString()}
        </span>
      </div>
    </div>
  )
}

export { AVATARS }
