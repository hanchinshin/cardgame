import { useGameStore } from './store/gameStore.js'
import { useThemeStore } from './store/themeStore.js'
import StartScreen from './components/StartScreen.jsx'
import Table from './components/Table.jsx'

export default function App() {
  const phase = useGameStore(s => s.phase)
  const theme = useThemeStore(s => s.theme)

  return (
    <div data-theme={theme}>
      {phase === 'idle' ? <StartScreen /> : <Table />}
    </div>
  )
}
