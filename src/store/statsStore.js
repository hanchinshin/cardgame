import { create } from 'zustand'

export const useStatsStore = create((set, get) => ({
  handsPlayed: 0,
  handsWon: 0,
  totalProfit: 0,
  profitHistory: [0],
  biggestPot: 0,
  actionCounts: { fold: 0, check: 0, call: 0, raise: 0 },

  recordHand: ({ won, profit, pot }) => {
    const state = get()
    const newTotal = state.totalProfit + profit
    set({
      handsPlayed: state.handsPlayed + 1,
      handsWon: state.handsWon + (won ? 1 : 0),
      totalProfit: newTotal,
      profitHistory: [...state.profitHistory, newTotal],
      biggestPot: Math.max(state.biggestPot, pot),
    })
  },

  recordAction: (action) => {
    const state = get()
    const key = action.toLowerCase().split(' ')[0]
    if (state.actionCounts[key] !== undefined) {
      set({
        actionCounts: { ...state.actionCounts, [key]: state.actionCounts[key] + 1 }
      })
    }
  },

  reset: () => set({
    handsPlayed: 0,
    handsWon: 0,
    totalProfit: 0,
    profitHistory: [0],
    biggestPot: 0,
    actionCounts: { fold: 0, check: 0, call: 0, raise: 0 },
  }),
}))
