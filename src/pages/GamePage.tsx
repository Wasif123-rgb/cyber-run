
import GameCanvas from '../components/GameCanvas'
import '../styles/game-page.css'

interface GamePageProps {
  level: number
  onBack: () => void
  onGameOver: (score: number, distance: number) => void
  onLevelComplete: (score: number, distance: number) => void
}

export default function GamePage({
  level,
  onBack,
  onGameOver,
  onLevelComplete,
}: GamePageProps) {
  return (
    <main className="game-page">
      <GameCanvas
        level={level}
        onGameOver={onGameOver}
        onLevelComplete={onLevelComplete}
      />

      <button className="game-exit-button" onClick={onBack}>
        EXIT RUN
      </button>
    </main>
  )
}
