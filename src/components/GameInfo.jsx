import { useState } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { useThemeStore } from '../store/themeStore.js'
import { Sound } from '../utils/sound.js'
import Rules from './Rules.jsx'
import Stats from './Stats.jsx'

const LANG_LABELS = { en: 'EN', cn: '中', jp: '日' }
const LANG_ORDER = ['en', 'cn', 'jp']

export default function GameInfo() {
  const [showMenu, setShowMenu] = useState(false)
  const [showLog, setShowLog] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const [isMuted, setIsMuted] = useState(Sound.isMuted())
  const handNumber = useGameStore(s => s.handNumber)
  const handLog = useGameStore(s => s.handLog)
  const speed = useGameStore(s => s.speed)
  const setSpeed = useGameStore(s => s.setSpeed)
  const t = useI18nStore(s => s.t)
  const lang = useI18nStore(s => s.lang)
  const setLang = useI18nStore(s => s.setLang)
  const theme = useThemeStore(s => s.theme)
  const toggleTheme = useThemeStore(s => s.toggleTheme)
  const feltTheme = useThemeStore(s => s.feltTheme)
  const setFelt = useThemeStore(s => s.setFelt)
  const cardBack = useThemeStore(s => s.cardBack)
  const setCardBack = useThemeStore(s => s.setCardBack)

  const nextLang = () => {
    const idx = LANG_ORDER.indexOf(lang)
    setLang(LANG_ORDER[(idx + 1) % LANG_ORDER.length])
  }

  return (
    <>
      {/* Minimal top bar */}
      <div className="w-full max-w-6xl flex items-center justify-between px-4 sm:px-6 py-3 z-40 flex-shrink-0">
        <span className="text-xs text-[var(--color-text-muted)]">
          {t('hand')} #{handNumber}
        </span>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer
                     ${showMenu
                       ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)]'
                       : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}`}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
          </svg>
        </button>
      </div>

      {/* Settings dropdown menu */}
      {showMenu && (
        <div className="absolute top-14 right-4 bg-[var(--color-bg-surface)] rounded-2xl p-3 z-50
                        animate-pop-in border border-[var(--color-border)] shadow-xl w-56">
          <div className="flex flex-col gap-2">
            {/* Language */}
            <button onClick={nextLang}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              <span>{t('language') || 'Language'}</span>
              <span className="text-[var(--color-text-muted)]">{LANG_LABELS[lang]}</span>
            </button>
            {/* Theme */}
            <button onClick={toggleTheme}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
            {/* Sound */}
            <button onClick={() => setIsMuted(Sound.toggleMute())}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              <span>{isMuted ? 'Unmute' : 'Mute'}</span>
              <span>{isMuted ? '🔇' : '🔊'}</span>
            </button>
            {/* Speed */}
            <button onClick={() => setSpeed(speed === 'fast' ? 'normal' : 'fast')}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              <span>{t('speed') || 'Speed'}</span>
              <span className={speed === 'fast' ? 'text-[var(--color-accent)]' : ''}>
                {speed === 'fast' ? `⚡ ${t('fast')}` : `● ${t('normal')}`}
              </span>
            </button>
            {/* Felt colors */}
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs text-[var(--color-text-secondary)]">Felt</span>
              <div className="flex gap-1.5">
                {[
                  { id: 'green', color: '#1B5E3B' },
                  { id: 'blue', color: '#1B3B5E' },
                  { id: 'red', color: '#5E1B1B' },
                  { id: 'purple', color: '#3B1B5E' },
                ].map(f => (
                  <button key={f.id} onClick={() => setFelt(f.id)}
                    className={`w-5 h-5 rounded-full cursor-pointer transition-all duration-200
                               ${feltTheme === f.id ? 'ring-2 ring-[var(--color-text-primary)] scale-110' : 'opacity-60 hover:opacity-100'}`}
                    style={{ background: f.color }} />
                ))}
              </div>
            </div>
            {/* Card back styles */}
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs text-[var(--color-text-secondary)]">Cards</span>
              <div className="flex gap-1.5">
                {[
                  { id: 'classic', bg: 'linear-gradient(135deg, #2a2a2a, #3a3a3a)' },
                  { id: 'crimson', bg: 'linear-gradient(135deg, #4a1526, #8b1a3a)' },
                  { id: 'ocean', bg: 'linear-gradient(135deg, #0c2d48, #1a5276)' },
                ].map(c => (
                  <button key={c.id} onClick={() => setCardBack(c.id)}
                    className={`w-7 h-9 rounded cursor-pointer transition-all duration-200 border
                               ${cardBack === c.id ? 'ring-2 ring-[var(--color-text-primary)] scale-110 border-white/30' : 'opacity-60 hover:opacity-100 border-white/10'}`}
                    style={{ background: c.bg }} />
                ))}
              </div>
            </div>
            {/* Divider */}
            <div className="h-px bg-[var(--color-border)] my-1" />
            {/* Rules */}
            <button onClick={() => { setShowRules(true); setShowMenu(false) }}
              className="flex items-center px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              {t('rules')}
            </button>
            {/* Stats */}
            <button onClick={() => { setShowStats(true); setShowMenu(false) }}
              className="flex items-center px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              {t('stats')}
            </button>
            {/* Log */}
            <button onClick={() => { setShowLog(!showLog); setShowMenu(false) }}
              className="flex items-center px-3 py-2 rounded-xl text-xs text-[var(--color-text-secondary)]
                         hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer">
              {t('log')}
            </button>
          </div>
        </div>
      )}

      {/* Hand log panel */}
      {showLog && (
        <div className="absolute top-14 right-4 w-60 max-h-64 overflow-y-auto bg-[var(--color-bg-surface)]
                        rounded-2xl p-3 z-50 animate-pop-in border border-[var(--color-border)] shadow-xl">
          <h3 className="text-[11px] font-medium text-[var(--color-text-primary)] mb-2">{t('handHistory')}</h3>
          {handLog.length === 0 ? (
            <p className="text-[10px] text-[var(--color-text-muted)]">{t('noHands')}</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {[...handLog].reverse().slice(0, 20).map((entry, i) => (
                <div key={i} className="text-[10px] text-[var(--color-text-secondary)] pb-1.5 border-b border-[var(--color-border)] last:border-0">
                  <span className="text-[var(--color-text-muted)]">#{entry.hand}</span>{' '}
                  <span className="text-[var(--color-accent)]">{entry.winners}</span>{' '}
                  {t('won')} {entry.pot} — {t.hand(entry.handName)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rules modal */}
      {showRules && <Rules onClose={() => setShowRules(false)} />}

      {/* Stats modal */}
      {showStats && <Stats onClose={() => setShowStats(false)} />}
    </>
  )
}
