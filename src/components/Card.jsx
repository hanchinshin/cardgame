import { SUIT_SYMBOLS } from '../game/deck.js'
import { useThemeStore } from '../store/themeStore.js'

export default function Card({ card, faceDown = false, small = false, highlight = false, dimmed = false, delay = 0 }) {
  if (!card) return null

  if (faceDown) {
    return <CardBack delay={delay} small={small} size={small ? undefined : 'medium'} />
  }

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds'
  const symbol = SUIT_SYMBOLS[card.suit]

  if (small) {
    return (
      <div
        className={`w-[var(--small-card-w)] h-[var(--small-card-h)] rounded-lg card-face flex flex-col items-center justify-center
                    animate-deal flex-shrink-0 relative
                    ${highlight ? 'ring-2 ring-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent-dim)]' : ''}`}
        style={{ animationDelay: `${delay}ms` }}
      >
        <span className={`text-[clamp(0.62rem,1.6vmin,0.75rem)] font-bold leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
          {card.rank}
        </span>
        <span className={`text-[clamp(0.58rem,1.5vmin,0.6875rem)] leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
          {symbol}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`w-[var(--player-card-w)] h-[var(--player-card-h)] rounded-xl card-face flex flex-col p-[clamp(0.35rem,0.9vmin,0.5rem)] relative
                  animate-deal flex-shrink-0 transition-opacity duration-300
                  ${highlight ? 'ring-2 ring-[var(--color-accent)] shadow-[0_0_12px_var(--color-accent-dim)]' : ''}
                  ${dimmed ? 'opacity-50 saturate-50' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`font-bold text-[clamp(1rem,2.8vmin,1.5rem)] leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
        {card.rank}
      </div>
      <div className={`text-[clamp(0.8rem,2.1vmin,1.125rem)] leading-none mt-0.5 ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
        {symbol}
      </div>
      <div className={`absolute bottom-[clamp(0.35rem,0.9vmin,0.5rem)] right-[clamp(0.35rem,0.9vmin,0.5rem)] rotate-180`}>
        <div className={`font-bold text-[clamp(1rem,2.8vmin,1.5rem)] leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
          {card.rank}
        </div>
        <div className={`text-[clamp(0.8rem,2.1vmin,1.125rem)] leading-none mt-0.5 ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
          {symbol}
        </div>
      </div>
    </div>
  )
}

export function CommunityCard({ card, delay = 0, highlight = false }) {
  if (!card) return null

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds'
  const symbol = SUIT_SYMBOLS[card.suit]

  return (
    <div
      className={`w-[var(--community-card-w)] h-[var(--community-card-h)] rounded-lg card-face flex flex-col items-center justify-center gap-1
                 animate-card-flip flex-shrink-0
                 ${highlight ? 'ring-2 ring-[var(--color-accent)] shadow-[0_0_12px_var(--color-accent-dim)]' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className={`text-[clamp(0.95rem,2.5vmin,1.25rem)] font-bold leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
        {card.rank}
      </span>
      <span className={`text-[clamp(1rem,2.8vmin,1.5rem)] leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-gray-900'}`}>
        {symbol}
      </span>
    </div>
  )
}

export function CardBack({ delay = 0, small = false, size: sizeProp }) {
  const cardBack = useThemeStore(s => s.cardBack)
  const sizeClass = sizeProp === 'medium'
    ? 'w-[var(--medium-card-w)] h-[var(--medium-card-h)]'
    : small
      ? 'w-[var(--small-card-w)] h-[var(--small-card-h)]'
      : 'w-[var(--community-card-w)] h-[var(--community-card-h)]'
  return (
    <div
      className={`${sizeClass} rounded-lg card-back-${cardBack} border border-[var(--color-border)]
                 animate-deal flex-shrink-0 shadow-md relative`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="absolute inset-[3px] rounded-md border border-[var(--color-border)]" />
    </div>
  )
}
