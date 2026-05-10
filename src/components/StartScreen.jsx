import { useGameStore } from '../store/gameStore.js'
import { useI18nStore } from '../store/i18nStore.js'
import { useThemeStore } from '../store/themeStore.js'

const LANG_LABELS = { en: 'EN', cn: '中文', jp: '日本語' }
const LANG_ORDER = ['en', 'cn', 'jp']

export default function StartScreen() {
  const startGame = useGameStore(s => s.startGame)
  const t = useI18nStore(s => s.t)
  const lang = useI18nStore(s => s.lang)
  const setLang = useI18nStore(s => s.setLang)
  const theme = useThemeStore(s => s.theme)
  const toggleTheme = useThemeStore(s => s.toggleTheme)

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[var(--color-bg-primary)] relative overflow-x-hidden px-4 py-20">
      {/* Top-right settings */}
      <div className="absolute top-4 right-4 left-4 flex justify-end gap-2">
        <div className="flex rounded-full border border-[var(--color-border)] overflow-hidden">
          {LANG_ORDER.map(l => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`text-[11px] px-3 py-1.5 transition-all duration-200 cursor-pointer
                         ${lang === l
                           ? 'bg-[var(--color-accent)] text-black font-medium'
                           : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'}`}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
        <button
          onClick={toggleTheme}
          className="text-sm px-3 py-1.5 rounded-full border border-[var(--color-border)]
                     text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]
                     hover:border-[var(--color-border-hover)] transition-all duration-200 cursor-pointer"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>

      <div className="flex max-w-full flex-col items-center gap-8 animate-fade-in text-center">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-[clamp(2.5rem,13vw,4rem)] font-light tracking-tight text-[var(--color-text-primary)]">
            {t('title')}
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm">
            {t('subtitle')}
          </p>
        </div>
        <button
          onClick={startGame}
          className="mt-4 bg-[var(--color-accent)] text-black px-12 py-4 rounded-full text-base font-medium
                     transition-transform duration-300 hover:scale-[1.08] active:scale-95
                     cursor-pointer shadow-[0_0_24px_var(--color-accent-dim)]"
        >
          {t('startGame')}
        </button>
      </div>
    </div>
  )
}
