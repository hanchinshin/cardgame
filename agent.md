# agent.md

This file provides guidance to coding agents when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (Vite, hot reload)
npm run build    # Production build (outputs to dist/)
npm run preview  # Preview production build locally
```

No test framework is configured. Verify changes with `npx vite build` (ensures no compile errors).

## Architecture

Texas Hold'em poker game — React 19 + Zustand + Tailwind CSS v4 (using `@theme` block, not tailwind.config).

### State Management (Zustand stores)

- **gameStore.js** — Central game engine. Drives the game loop through phases: `idle → dealing → preflop → flop → turn → river → showdown`. Contains all game actions (`startGame`, `startHand`, `processAction`, `processAITurn`, `advancePhase`, `endHand`). Player advances to next hand manually via "Next hand" button (no auto-advance).
- **i18nStore.js** — 3 languages (EN/CN/JP). `t('key')` for UI strings, `t.hand(name)` for hand names, `t.action(label)` for action labels. Reactivity fix: `setLang` creates a new `t` function reference via `makeT(lang)`.
- **themeStore.js** — Dark/light theme, felt color (green/blue/red/purple), card back style (classic/crimson/ocean).
- **statsStore.js** — Tracks hands played, win rate, profit history, action counts.

### Game Logic (`src/game/`)

- **deck.js** — Creates/shuffles 52-card deck. Cards are `{ id, rank, suit }`.
- **evaluator.js** — `evaluateHand(holeCards, communityCards)` returns `{ name, rank, cards }`. Rank 0=High Card through 9=Royal Flush.
- **ai.js** — 5 AI personalities with position-aware, board-texture-aware decisions. Short-stack logic (push/fold at <10BB). Raise sizing based on hand strength, pot, aggression, board wetness.

### Component Hierarchy

- **App.jsx** — Routes between StartScreen (idle phase) and Table (all other phases).
- **Table.jsx** — Main layout: opponents row → poker table → controls + player panel. Contains rebuy modal and confetti.
- **PlayerSeat.jsx** — `OpponentRow` (5 AI opponents with avatars, chips, cards, action labels, emotes) and `PlayerPanel` (player's cards + info panel with hand label and chip count).
- **Controls.jsx** — Fold/Check-Call/Raise buttons during player's turn; "Next hand"/"New Game" button during showdown/game-over.
- **PokerTable.jsx** — Felt table with community cards, pot display, phase indicator.
- **GameInfo.jsx** — Minimal top bar with hand number + settings menu (collapsed dropdown).

### Styling

CSS custom properties defined in `@theme` block in `index.css`. Light mode overrides via `[data-theme="light"]` selector. Animations defined as `@keyframes` in index.css with utility classes (`.animate-deal`, `.animate-card-flip`, `.animate-pop-in`, etc.). `prefers-reduced-motion` disables all animations.

### Key Patterns

- Pot calculation is incremental (`state.pot + bettedThisAction`), not recalculated from bets.
- AI turns use `setTimeout` for delay between actions; a guard check verifies `currentPlayerIndex` hasn't changed before executing.
- Card components accept `dimmed` prop for non-winning cards during showdown.
- The `CardBack` component reads `cardBack` theme from themeStore to apply selected card-back style.
- Emotes trigger ~40% of the time after AI actions, keyed by personality style.

## Language

The user communicates in Chinese. UI supports EN/CN/JP.
