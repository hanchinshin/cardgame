import { useI18nStore } from '../store/i18nStore.js'
import { SUIT_SYMBOLS } from '../game/deck.js'

const HAND_RANKINGS = [
  {
    nameKey: 'royalFlush',
    desc: 'Highest-ranking straight flush',
    cards: [
      { rank: 'A', suit: 'hearts' }, { rank: 'K', suit: 'hearts' }, { rank: 'Q', suit: 'hearts' },
      { rank: 'J', suit: 'hearts' }, { rank: '10', suit: 'hearts' },
    ],
  },
  {
    nameKey: 'straightFlush',
    desc: '5 same-suit cards in sequence',
    cards: [
      { rank: 'J', suit: 'clubs' }, { rank: '10', suit: 'clubs' }, { rank: '9', suit: 'clubs' },
      { rank: '8', suit: 'clubs' }, { rank: '7', suit: 'clubs' },
    ],
  },
  {
    nameKey: 'fourOfAKind',
    desc: '4 cards of the same rank',
    cards: [
      { rank: '8', suit: 'spades' }, { rank: '8', suit: 'hearts' }, { rank: '8', suit: 'diamonds' },
      { rank: '8', suit: 'clubs' }, { rank: '6', suit: 'spades', dim: true },
    ],
  },
  {
    nameKey: 'fullHouse',
    desc: 'Three of a kind with a pair',
    cards: [
      { rank: 'A', suit: 'hearts' }, { rank: 'A', suit: 'diamonds' }, { rank: 'A', suit: 'clubs' },
      { rank: '10', suit: 'spades' }, { rank: '10', suit: 'hearts' },
    ],
  },
  {
    nameKey: 'flush',
    desc: '5 cards of the same suit',
    cards: [
      { rank: 'K', suit: 'spades' }, { rank: 'J', suit: 'spades' }, { rank: '9', suit: 'spades' },
      { rank: '8', suit: 'spades' }, { rank: '2', suit: 'spades' },
    ],
  },
  {
    nameKey: 'straight',
    desc: '5 cards in sequence',
    cards: [
      { rank: '10', suit: 'clubs' }, { rank: '9', suit: 'hearts' }, { rank: '8', suit: 'spades' },
      { rank: '7', suit: 'hearts' }, { rank: '6', suit: 'clubs' },
    ],
  },
  {
    nameKey: 'threeOfAKind',
    desc: '3 cards of the same rank',
    cards: [
      { rank: '7', suit: 'hearts' }, { rank: '7', suit: 'clubs' }, { rank: '7', suit: 'spades' },
      { rank: 'K', suit: 'hearts', dim: true }, { rank: 'J', suit: 'spades', dim: true },
    ],
  },
  {
    nameKey: 'twoPair',
    desc: '2 cards of the same rank twice',
    cards: [
      { rank: 'J', suit: 'spades' }, { rank: 'J', suit: 'hearts' }, { rank: '4', suit: 'clubs' },
      { rank: '4', suit: 'diamonds' }, { rank: 'Q', suit: 'spades', dim: true },
    ],
  },
  {
    nameKey: 'pair',
    desc: '2 cards of the same rank',
    cards: [
      { rank: 'K', suit: 'clubs' }, { rank: 'K', suit: 'diamonds' }, { rank: '9', suit: 'spades', dim: true },
      { rank: '2', suit: 'hearts', dim: true }, { rank: '10', suit: 'clubs', dim: true },
    ],
  },
  {
    nameKey: 'highCard',
    desc: 'Highest-ranking card',
    cards: [
      { rank: 'A', suit: 'clubs' }, { rank: '7', suit: 'hearts', dim: true }, { rank: '3', suit: 'diamonds', dim: true },
      { rank: '9', suit: 'spades', dim: true }, { rank: '2', suit: 'clubs', dim: true },
    ],
  },
]

function MiniCard({ rank, suit, dim }) {
  const isRed = suit === 'hearts' || suit === 'diamonds'
  return (
    <div className={`w-8 h-11 rounded-md flex flex-col items-center justify-center
                    border border-[var(--color-border)] bg-[var(--color-bg-elevated)]
                    ${dim ? 'opacity-40' : ''}`}>
      <span className={`text-xs font-bold leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-[var(--color-text-primary)]'}`}>
        {rank}
      </span>
      <span className={`text-[10px] leading-none ${isRed ? 'text-[var(--color-red-suit)]' : 'text-[var(--color-text-primary)]'}`}>
        {SUIT_SYMBOLS[suit]}
      </span>
    </div>
  )
}

export default function Rules({ onClose }) {
  const t = useI18nStore(s => s.t)

  return (
    <div className="absolute inset-0 bg-[var(--color-overlay)] backdrop-blur-sm flex items-end justify-center z-50 animate-fade-in"
         onClick={onClose}>
      <div className="w-full max-w-sm mx-4 max-h-[85vh] bg-[var(--color-bg-surface)] rounded-t-3xl
                      border border-[var(--color-border)] border-b-0 shadow-2xl animate-slide-up overflow-hidden flex flex-col"
           onClick={e => e.stopPropagation()}>
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[var(--color-text-muted)] opacity-40" />
        </div>

        {/* Title */}
        <h2 className="text-xl font-medium text-[var(--color-text-primary)] text-center py-3">
          {t('handRankings')}
        </h2>

        {/* Hand list */}
        <div className="flex-1 overflow-y-auto px-5 pb-8">
          <div className="flex flex-col gap-5">
            {HAND_RANKINGS.map((hand, i) => (
              <div key={hand.nameKey} className={`flex items-center gap-4
                         ${i === HAND_RANKINGS.length - 1 ? 'p-3 rounded-2xl border border-[var(--color-border)]' : ''}`}>
                {/* Cards */}
                <div className="flex gap-1 flex-shrink-0">
                  {hand.cards.map((c, j) => (
                    <MiniCard key={j} rank={c.rank} suit={c.suit} dim={c.dim} />
                  ))}
                </div>
                {/* Label */}
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {t(hand.nameKey)}
                  </span>
                  <span className="text-[11px] text-[var(--color-text-muted)] leading-tight">
                    {hand.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
