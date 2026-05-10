import { create } from 'zustand'
import { createDeck, deal } from '../game/deck.js'
import { AI_PERSONALITIES, getAIDecision } from '../game/ai.js'
import { findWinners } from '../game/evaluator.js'
import { Sound } from '../utils/sound.js'
import { useStatsStore } from './statsStore.js'

const SMALL_BLIND = 10
const BIG_BLIND = 20
const STARTING_CHIPS = 1000
const REBUY_AMOUNT = 500
const MAX_REBUYS = 3

function createPlayers() {
  return [
    { id: 0, name: 'You', chips: STARTING_CHIPS, holeCards: [], bet: 0, folded: false, isAI: false, personality: null, allIn: false, lastAction: null },
    ...AI_PERSONALITIES.map((p, i) => ({
      id: i + 1,
      name: p.name,
      chips: STARTING_CHIPS,
      holeCards: [],
      bet: 0,
      folded: false,
      isAI: true,
      personality: p,
      allIn: false,
      lastAction: null,
    })),
  ]
}

export const useGameStore = create((set, get) => ({
  players: createPlayers(),
  communityCards: [],
  deck: [],
  pot: 0,
  currentBet: 0,
  minRaise: BIG_BLIND,
  dealerIndex: 0,
  currentPlayerIndex: -1,
  phase: 'idle',
  winners: [],
  handNumber: 0,
  isProcessing: false,
  gameOver: false,
  announcement: null,
  handLog: [],
  speed: 'normal',
  rebuysUsed: 0,
  showRebuy: false,
  sbIndex: -1,
  bbIndex: -1,
  lastChipChange: 0,
  winningCardIds: [],
  emotes: {},
  showConfetti: false,

  setSpeed: (speed) => set({ speed }),

  startGame: () => {
    set({
      players: createPlayers(),
      communityCards: [],
      pot: 0,
      currentBet: 0,
      phase: 'idle',
      winners: [],
      handNumber: 0,
      gameOver: false,
      announcement: null,
      handLog: [],
      dealerIndex: Math.floor(Math.random() * 6),
      rebuysUsed: 0,
      showRebuy: false,
    })
    useStatsStore.getState().reset()
    Sound.button()
    setTimeout(() => get().startHand(), 300)
  },

  rebuy: () => {
    const state = get()
    if (state.rebuysUsed >= MAX_REBUYS) return

    const players = state.players.map((p, i) => {
      if (i === 0) return { ...p, chips: REBUY_AMOUNT, folded: false }
      return p
    })

    Sound.rebuy()
    set({
      players,
      rebuysUsed: state.rebuysUsed + 1,
      showRebuy: false,
      announcement: { type: 'rebuy', amount: REBUY_AMOUNT, remaining: MAX_REBUYS - state.rebuysUsed - 1 },
    })

    setTimeout(() => get().startHand(), 1000)
  },

  startHand: () => {
    const state = get()
    if (state.isProcessing) return

    // Check if player is broke
    if (state.players[0].chips <= 0) {
      if (state.rebuysUsed < MAX_REBUYS) {
        set({ showRebuy: true })
        return
      } else {
        set({ gameOver: true, announcement: { type: 'outOfChips' } })
        Sound.lose()
        return
      }
    }

    const players = state.players.map(p => ({
      ...p,
      holeCards: [],
      bet: 0,
      folded: p.chips <= 0,
      allIn: false,
      lastAction: null,
    }))

    const dealerIndex = nextActive(players, state.dealerIndex)
    const deck = createDeck()

    Sound.newHand()
    set({
      players,
      communityCards: [],
      deck,
      pot: 0,
      currentBet: 0,
      minRaise: BIG_BLIND,
      dealerIndex,
      currentPlayerIndex: -1,
      phase: 'dealing',
      winners: [],
      winningCardIds: [],
      isProcessing: true,
      announcement: null,
      handNumber: state.handNumber + 1,
      showRebuy: false,
    })

    const delay = state.speed === 'fast' ? 400 : 800
    setTimeout(() => get().dealCards(), delay)
  },

  dealCards: () => {
    const state = get()
    let { deck, players } = state

    const updatedPlayers = players.map(p => {
      if (p.folded) return p
      const { cards, remaining } = deal(deck, 2)
      deck = remaining
      return { ...p, holeCards: cards }
    })

    Sound.deal()
    set({ players: updatedPlayers, deck })

    const delay = state.speed === 'fast' ? 400 : 800
    setTimeout(() => get().postBlinds(), delay)
  },

  postBlinds: () => {
    const state = get()
    const { players, dealerIndex } = state
    const updated = [...players]

    const sbIdx = nextActive(updated, dealerIndex)
    const bbIdx = nextActive(updated, sbIdx)

    const sbAmount = Math.min(SMALL_BLIND, updated[sbIdx].chips)
    updated[sbIdx] = { ...updated[sbIdx], bet: sbAmount, chips: updated[sbIdx].chips - sbAmount, lastAction: 'SB' }
    if (updated[sbIdx].chips === 0) updated[sbIdx].allIn = true

    const bbAmount = Math.min(BIG_BLIND, updated[bbIdx].chips)
    updated[bbIdx] = { ...updated[bbIdx], bet: bbAmount, chips: updated[bbIdx].chips - bbAmount, lastAction: 'BB' }
    if (updated[bbIdx].chips === 0) updated[bbIdx].allIn = true

    const pot = sbAmount + bbAmount
    const startIdx = nextActive(updated, bbIdx)

    Sound.chips()
    set({
      players: updated,
      pot,
      currentBet: BIG_BLIND,
      minRaise: BIG_BLIND,
      phase: 'preflop',
      currentPlayerIndex: startIdx,
      isProcessing: false,
      sbIndex: sbIdx,
      bbIndex: bbIdx,
    })

    if (updated[startIdx].isAI) {
      get().processAITurn()
    }
  },

  processAction: (action, amount = 0) => {
    const state = get()
    if (state.isProcessing) return

    const { players, currentPlayerIndex, currentBet } = state
    const player = players[currentPlayerIndex]
    if (!player || player.isAI) return

    const updated = [...players]
    const p = { ...updated[currentPlayerIndex] }

    switch (action) {
      case 'fold':
        p.folded = true
        p.lastAction = 'Fold'
        Sound.fold()
        break
      case 'check':
        p.lastAction = 'Check'
        Sound.check()
        break
      case 'call': {
        const toCall = Math.min(currentBet - p.bet, p.chips)
        p.chips -= toCall
        p.bet += toCall
        p.lastAction = `Call ${toCall}`
        if (p.chips === 0) p.allIn = true
        Sound.call()
        break
      }
      case 'raise': {
        const raiseAmount = Math.min(amount, p.chips)
        p.chips -= raiseAmount
        p.bet += raiseAmount
        p.lastAction = `Raise ${raiseAmount}`
        if (p.chips === 0) p.allIn = true
        Sound.raise()
        break
      }
    }

    updated[currentPlayerIndex] = p
    const bettedThisAction = p.bet - players[currentPlayerIndex].bet
    const newCurrentBet = action === 'raise' ? p.bet : currentBet

    useStatsStore.getState().recordAction(action)

    set({
      players: updated,
      pot: state.pot + bettedThisAction,
      currentBet: newCurrentBet,
      minRaise: action === 'raise' ? BIG_BLIND : state.minRaise,
    })

    get().advanceTurn()
  },

  processAITurn: () => {
    const state = get()
    const { players, currentPlayerIndex, speed } = state

    const player = players[currentPlayerIndex]
    if (!player || !player.isAI || player.folded || player.allIn) {
      get().advanceTurn()
      return
    }

    set({ isProcessing: true })
    const delay = speed === 'fast' ? 400 : 800 + Math.random() * 800

    setTimeout(() => {
      const currentState = get()
      if (currentState.currentPlayerIndex !== currentPlayerIndex) {
        set({ isProcessing: false })
        return
      }
      const position = getPlayerPosition(currentPlayerIndex, currentState.dealerIndex, currentState.players)
      const decision = getAIDecision(
        currentState.players[currentPlayerIndex],
        {
          phase: currentState.phase,
          currentBet: currentState.currentBet,
          pot: currentState.pot,
          communityCards: currentState.communityCards,
          position,
          bigBlind: BIG_BLIND,
        }
      )

      const updated = [...currentState.players]
      const p = { ...updated[currentPlayerIndex] }
      const toCall = currentState.currentBet - p.bet

      switch (decision.action) {
        case 'fold':
          p.folded = true
          p.lastAction = 'Fold'
          Sound.fold()
          break
        case 'check':
          p.lastAction = 'Check'
          Sound.check()
          break
        case 'call': {
          const callAmt = Math.min(toCall, p.chips)
          p.chips -= callAmt
          p.bet += callAmt
          p.lastAction = 'Call'
          if (p.chips === 0) p.allIn = true
          Sound.call()
          break
        }
        case 'raise': {
          const raiseAmt = Math.min(decision.amount, p.chips)
          p.chips -= raiseAmt
          p.bet += raiseAmt
          p.lastAction = 'Raise'
          if (p.chips === 0) p.allIn = true
          Sound.raise()
          break
        }
      }

      updated[currentPlayerIndex] = p
      const bettedThisAction = p.bet - currentState.players[currentPlayerIndex].bet
      const newCurrentBet = decision.action === 'raise' ? p.bet : currentState.currentBet

      const emoteKey = getEmote(player.personality.style, decision.action)
      const newEmotes = emoteKey
        ? { ...currentState.emotes, [player.id]: emoteKey }
        : currentState.emotes

      set({
        players: updated,
        pot: currentState.pot + bettedThisAction,
        currentBet: newCurrentBet,
        isProcessing: false,
        emotes: newEmotes,
      })

      if (emoteKey) {
        setTimeout(() => {
          const s = get()
          if (s.emotes[player.id] === emoteKey) {
            const cleared = { ...s.emotes }
            delete cleared[player.id]
            set({ emotes: cleared })
          }
        }, 2200)
      }

      get().advanceTurn()
    }, delay)
  },

  advanceTurn: () => {
    const state = get()
    const { players, currentPlayerIndex } = state

    const inHand = players.filter(p => !p.folded)
    if (inHand.length <= 1) {
      get().endHand()
      return
    }

    const nextIdx = findNextPlayer(players, currentPlayerIndex)

    if (nextIdx === -1 || isRoundComplete(players, state.currentBet)) {
      get().advancePhase()
      return
    }

    set({ currentPlayerIndex: nextIdx })

    if (players[nextIdx].isAI) {
      get().processAITurn()
    }
  },

  advancePhase: () => {
    const state = get()
    let { deck, communityCards, players, phase, speed } = state

    const updatedPlayers = players.map(p => ({ ...p, bet: 0, lastAction: null }))

    let newPhase
    let newCommunity = [...communityCards]

    if (phase === 'preflop') {
      newPhase = 'flop'
      const { cards, remaining } = deal(deck, 3)
      newCommunity = cards
      deck = remaining
    } else if (phase === 'flop') {
      newPhase = 'turn'
      const { cards, remaining } = deal(deck, 1)
      newCommunity = [...communityCards, ...cards]
      deck = remaining
    } else if (phase === 'turn') {
      newPhase = 'river'
      const { cards, remaining } = deal(deck, 1)
      newCommunity = [...communityCards, ...cards]
      deck = remaining
    } else if (phase === 'river') {
      newPhase = 'showdown'
      set({ phase: newPhase, players: updatedPlayers, currentPlayerIndex: -1 })
      const delay = speed === 'fast' ? 500 : 1000
      setTimeout(() => get().endHand(), delay)
      return
    }

    Sound.flip()

    const activePlayers = updatedPlayers.filter(p => !p.folded && !p.allIn)
    if (activePlayers.length < 2) {
      set({
        phase: newPhase,
        communityCards: newCommunity,
        deck,
        players: updatedPlayers,
        currentBet: 0,
        currentPlayerIndex: -1,
      })
      const delay = speed === 'fast' ? 400 : 700
      setTimeout(() => get().advancePhase(), delay)
      return
    }

    const dealerIdx = state.dealerIndex
    const firstIdx = nextActive(updatedPlayers, dealerIdx)

    set({
      phase: newPhase,
      communityCards: newCommunity,
      deck,
      players: updatedPlayers,
      currentBet: 0,
      minRaise: BIG_BLIND,
      currentPlayerIndex: firstIdx,
    })

    const delay = speed === 'fast' ? 300 : 600
    setTimeout(() => {
      if (get().players[firstIdx].isAI) {
        get().processAITurn()
      }
    }, delay)
  },

  endHand: () => {
    const state = get()
    const { players, communityCards, pot } = state

    const inHand = players.filter(p => !p.folded)
    let winners

    if (inHand.length === 1) {
      winners = [inHand[0]]
    } else {
      winners = findWinners(players, communityCards)
    }

    const share = Math.floor(pot / winners.length)
    const playerChipsBefore = players[0].chips
    const updatedPlayers = players.map(p => {
      const isWinner = winners.some(w => w.id === p.id)
      return isWinner ? { ...p, chips: p.chips + share } : p
    })
    const chipChange = updatedPlayers[0].chips - playerChipsBefore

    const playerWon = winners.some(w => w.id === 0)
    useStatsStore.getState().recordHand({ won: playerWon, profit: chipChange, pot })

    const endEmotes = {}
    players.filter(p => p.isAI && !p.folded).forEach(p => {
      const isWinner = winners.some(w => w.id === p.id)
      const emoteKey = getEmote(p.personality.style, isWinner ? 'win' : 'lose')
      if (emoteKey) endEmotes[p.id] = emoteKey
    })

    const shouldConfetti = playerWon && pot > 100

    if (playerWon) {
      Sound.win()
    } else {
      Sound.chips()
    }

    const winnerNames = winners.map(w => w.name).join(', ')
    const handName = winners[0].handResult?.name || 'Last standing'

    const logEntry = {
      hand: state.handNumber,
      winners: winnerNames,
      pot,
      handName,
    }

    const winningCardIds = winners[0]?.handResult?.cards
      ? winners[0].handResult.cards.map(c => c.id)
      : []

    set({
      players: updatedPlayers,
      winners,
      phase: 'showdown',
      currentPlayerIndex: -1,
      announcement: { type: 'win', names: winnerNames, pot, handName },
      handLog: [...state.handLog, logEntry],
      pot: 0,
      lastChipChange: chipChange,
      winningCardIds,
      emotes: endEmotes,
      showConfetti: shouldConfetti,
    })

    if (Object.keys(endEmotes).length > 0) {
      setTimeout(() => set({ emotes: {} }), 2500)
    }
    if (shouldConfetti) {
      setTimeout(() => set({ showConfetti: false }), 3000)
    }

    const alive = updatedPlayers.filter(p => p.chips > 0)
    if (alive.length <= 1) {
      setTimeout(() => {
        set({ gameOver: true, announcement: { type: 'gameOver', name: alive[0]?.name || 'Unknown' } })
      }, 2000)
      return
    }

  },
}))

function nextActive(players, fromIndex) {
  let idx = (fromIndex + 1) % players.length
  let attempts = 0
  while ((players[idx].folded || players[idx].chips <= 0) && attempts < players.length) {
    idx = (idx + 1) % players.length
    attempts++
  }
  return idx
}

function findNextPlayer(players, currentIndex) {
  let idx = (currentIndex + 1) % players.length
  let attempts = 0
  while (attempts < players.length) {
    if (!players[idx].folded && !players[idx].allIn) {
      return idx
    }
    idx = (idx + 1) % players.length
    attempts++
  }
  return -1
}

function isRoundComplete(players, currentBet) {
  const active = players.filter(p => !p.folded && !p.allIn)
  if (active.length === 0) return true
  return active.every(p => {
    const hasActed = p.lastAction !== null && p.lastAction !== 'SB' && p.lastAction !== 'BB'
    return p.bet === currentBet && hasActed
  })
}

const EMOTES = {
  fold: {
    'tight-aggressive': ['emoteNotWorth', 'emoteHmm'],
    'loose-aggressive': ['emoteNextTime', 'emoteLetsGo'],
    'tight-passive': ['emoteHmm', 'emoteDots'],
    'loose-passive': ['emoteHmm', 'emoteDots'],
    'balanced': ['emoteHmm', 'emoteDots'],
  },
  raise: {
    'tight-aggressive': ['emoteLetsGo', 'emoteInteresting'],
    'loose-aggressive': ['emoteLetsGo', 'emoteLetsGo'],
    'tight-passive': ['emoteDots', 'emoteInteresting'],
    'loose-passive': ['emoteIllSee', 'emoteDots'],
    'balanced': ['emoteInteresting', 'emoteLetsGo'],
  },
  call: {
    'tight-aggressive': ['emoteIllSee', 'emoteDots'],
    'loose-aggressive': ['emoteIllSee', 'emoteInteresting'],
    'tight-passive': ['emoteIllSee', 'emoteHmm'],
    'loose-passive': ['emoteIllSee', 'emoteDots'],
    'balanced': ['emoteIllSee', 'emoteInteresting'],
  },
  win: {
    'tight-aggressive': ['emoteEasy', 'emoteGG'],
    'loose-aggressive': ['emoteEasy', 'emoteLetsGo'],
    'tight-passive': ['emoteLucky', 'emoteGG'],
    'loose-passive': ['emoteLucky', 'emoteGG'],
    'balanced': ['emoteGG', 'emoteEasy'],
  },
  lose: {
    'tight-aggressive': ['emoteDots', 'emoteAgain'],
    'loose-aggressive': ['emoteAgain', 'emoteNextTime'],
    'tight-passive': ['emoteNiceHand', 'emoteDots'],
    'loose-passive': ['emoteNiceHand', 'emoteHmm'],
    'balanced': ['emoteNiceHand', 'emoteGG'],
  },
}

function getEmote(style, action) {
  if (Math.random() > 0.4) return null
  const options = EMOTES[action]?.[style]
  if (!options) return null
  return options[Math.floor(Math.random() * options.length)]
}

function getPlayerPosition(playerIndex, dealerIndex, players) {
  const activePlayers = players.filter(p => !p.folded && p.chips > 0)
  const totalActive = activePlayers.length
  if (totalActive <= 2) return 'blinds'

  let stepsFromDealer = 0
  let idx = dealerIndex
  while (idx !== playerIndex) {
    idx = (idx + 1) % players.length
    if (!players[idx].folded && players[idx].chips > 0) stepsFromDealer++
    if (idx === playerIndex) break
  }

  if (stepsFromDealer === 0) return 'button'
  const ratio = stepsFromDealer / totalActive
  if (ratio <= 0.33) return 'early'
  if (ratio <= 0.66) return 'middle'
  return 'late'
}
