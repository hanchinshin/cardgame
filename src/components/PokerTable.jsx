import { useGameStore } from '../store/gameStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { useThemeStore } from '../store/themeStore.js'
import { CommunityCard, CardBack } from './Card.jsx'

export default function PokerTable() {
  const communityCards = useGameStore(s => s.communityCards)
  const pot = useGameStore(s => s.pot)
  const phase = useGameStore(s => s.phase)
  const winningCardIds = useGameStore(s => s.winningCardIds)
  const winners = useGameStore(s => s.winners)
  const t = useI18nStore(s => s.t)
  const feltTheme = useThemeStore(s => s.feltTheme)

  const emptySlots = 5 - communityCards.length
  const isShowdown = phase === 'showdown' && winners.length > 0

  return (
    <div className="relative w-full mx-auto">
      {/* Table shape — rounded rectangle */}
      <div className="relative w-full aspect-[1.9/1] rounded-[clamp(1.25rem,4vw,1.75rem)] overflow-hidden
                      shadow-[0_8px_40px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.05)]">
        {/* Outer dark rim */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-b from-[#333] to-[#1a1a1a]" />
        {/* Gold border */}
        <div className="absolute inset-[4px] rounded-[20px] bg-gradient-to-b from-[var(--color-gold)] to-[var(--color-gold-dark)]" />
        {/* Inner dark rim */}
        <div className="absolute inset-[7px] rounded-[17px] bg-[#1a1a1a]" />
        {/* Felt */}
        <div className={`absolute inset-[10px] rounded-[14px] felt-texture felt-${feltTheme}`} />

        {/* Community cards */}
        <div className="game-community-cards absolute inset-0 flex items-center justify-center gap-[clamp(0.25rem,1.2vw,0.9rem)] px-3">
          {communityCards.map((card, i) => {
            const isWinningCard = isShowdown && winningCardIds.includes(card.id)
            return (
              <CommunityCard
                key={card.id}
                card={card}
                delay={i * 100}
                highlight={isWinningCard}
              />
            )
          })}
          {phase !== 'idle' && Array.from({ length: emptySlots }).map((_, i) => (
            <CardBack key={`empty-${i}`} delay={0} />
          ))}
        </div>

        {/* Phase indicator */}
        {phase && phase !== 'idle' && phase !== 'dealing' && phase !== 'showdown' && (
          <div className="absolute top-[clamp(0.5rem,1.6vw,0.75rem)] left-1/2 -translate-x-1/2 text-[clamp(0.5rem,1.3vmin,0.5625rem)] uppercase tracking-[0.18em]
                          text-white/40 bg-black/20 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
            {t(phase)}
          </div>
        )}

        {/* Pot display — always visible */}
        <div className="absolute bottom-[clamp(0.6rem,2vw,1rem)] left-1/2 -translate-x-1/2 flex items-center gap-2">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full transition-all duration-300
                          ${pot > 100 ? 'bg-black/40 backdrop-blur-sm shadow-[0_0_12px_rgba(255,224,102,0.15)]' : 'bg-black/30'}`}>
            <span className="text-[clamp(0.6rem,1.6vmin,0.75rem)] uppercase tracking-wide text-white/60 font-medium">{t('pot')}</span>
            <span className="text-[clamp(0.95rem,2.5vmin,1.125rem)] font-bold text-white">
              {pot.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
