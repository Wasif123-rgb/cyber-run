
import {
  ArrowLeft,
  Zap,
  Trophy,
} from 'lucide-react'
import '../styles/pages.css'

type ScreenVariant = 'default' | 'gameover' | 'complete' | 'victory'

interface ScreenPageProps {
  title: string
  description: string
  onBack: () => void
  variant?: ScreenVariant
  buttonLabel?: string
  score?: number
  distance?: number
}

export default function ScreenPage({
  title,
  description,
  onBack,
  variant = 'default',
  buttonLabel = 'BACK TO HOME',
  score = 0,
  distance = 0,
}: ScreenPageProps) {
  if (variant === 'gameover' || variant === 'victory') {
    const isGameOver = variant === 'gameover'

    return (
      <main
        className={`ending-screen ${
          isGameOver ? 'ending-gameover' : 'ending-victory'
        }`}
      >
        <img
          className="ending-artwork"
          src={isGameOver ? '/game-over.jpg' : '/game-completed.jpg'}
          alt={isGameOver ? 'Game Over' : 'Game Completed'}
          draggable={false}
        />

        {/* FINAL SCORE */}
        <div className="ending-live-score">
          {score.toLocaleString()}
        </div>

        {/* DISTANCE */}
        <div className="ending-live-distance">
          {distance.toLocaleString()} M
        </div>

        {/* RETURN BUTTON */}
        <button
          className="ending-return-hotspot"
          type="button"
          onClick={onBack}
          aria-label={buttonLabel}
          title={buttonLabel}
        />

      </main>
    )
  }

  const Icon = variant === 'complete' ? Trophy : Zap

  return (
    <main className={`screen-page screen-page--${variant}`}>
      <div className="screen-card">
        <div className="screen-status">
          {variant === 'complete'
            ? 'MISSION UPDATE // CONFIRMED'
            : 'CYBER RUN // SYSTEM'}
        </div>

        <Icon size={38} className="screen-icon" />

        <h1>{title}</h1>

        <p>{description}</p>

        <button className="screen-back-button" onClick={onBack}>
          <ArrowLeft size={18} />
          {buttonLabel}
        </button>

        <div className="screen-footer">
          CYBER RUN <span>•</span> END OF TRANSMISSION
        </div>
      </div>
    </main>
  )
}
