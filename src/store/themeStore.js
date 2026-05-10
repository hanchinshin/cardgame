import { create } from 'zustand'

export const useThemeStore = create((set) => ({
  theme: 'dark',
  feltTheme: 'green',
  cardBack: 'classic',
  toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setFelt: (feltTheme) => set({ feltTheme }),
  setCardBack: (cardBack) => set({ cardBack }),
}))
