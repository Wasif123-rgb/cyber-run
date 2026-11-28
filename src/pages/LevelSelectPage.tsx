
import { useState } from 'react'
import '../styles/level-select.css'

interface LevelSelectPageProps {
  unlockedLevels: number
  onBack: () => void
  onPlay: (level: number) => void
}

const missionImages = [
  '/mission-level-1.png',
  '/mission-level-2.jpg',
  '/mission-level-3.jpg',
  '/mission-level-4.jpg',
  '/mission-level-5.jpg',
]

const missionNames = [
  'NEON DISTRICT',
  'DARK ALLEY',
  'CYBER CORE',
  'DATA STORM',
  'THE LAST RUN',
]

export default function LevelSelectPage({
  unlockedLevels,
  onBack,
  onPlay,
}: LevelSelectPageProps) {
  const currentLevel = Math.min(5, Math.max(1, unlockedLevels || 1))
  const [selectedLevel, setSelectedLevel] = useState(currentLevel)

  const selectLevel = (level: number) => {
    // Completed and future levels cannot be selected.
    if (level === currentLevel) {
      setSelectedLevel(level)
    }
  }

  return (
    <main className={`mission-screen mission-screen-level-${selectedLevel}`}>
      <img
        className="mission-screen-art"
        src={missionImages[selectedLevel - 1]}
        alt={`Mission Select - ${selectedLevel} of 5`}
        draggable={false}
      />

      <button
        className="mission-back-hotspot"
        type="button"
        onClick={onBack}
        aria-label="Back to menu"
      />

      {/* Only the current level is playable. */}
      {missionNames.map((name, index) => {
        const level = index + 1
        const playable = level === currentLevel

        return (
          <button
            key={level}
            type="button"
            className={`mission-level-hotspot mission-level-${level}`}
            disabled={!playable}
            onClick={() => selectLevel(level)}
            aria-label={`${name}${playable ? ' available' : ' locked or completed'}`}
            title={playable ? `Select ${name}` : 'Unavailable'}
          />
        )
      })}

      <button
        className="mission-deploy-hotspot"
        type="button"
        onClick={() => onPlay(currentLevel)}
        aria-label={`Deploy to ${missionNames[currentLevel - 1]}`}
      />
    </main>
  )
}
