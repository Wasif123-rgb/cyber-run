
import { useState } from 'react'
import HomePage from './pages/HomePage'
import LevelSelectPage from './pages/LevelSelectPage'
import GamePage from './pages/GamePage'
import ScreenPage from './pages/ScreenPage'

const MAX_LEVELS = 5

type Screen =
  | 'home'
  | 'levels'
  | 'game'
  | 'scores'
  | 'settings'
  | 'results'

function getSavedProgress() {
  try {
    const saved = localStorage.getItem('cyber-run-progress')

    if (!saved) return 1

    const parsed = JSON.parse(saved)
    const level = Math.floor(Number(parsed.unlockedLevels) || 1)

    return Math.min(MAX_LEVELS, Math.max(1, level))
  } catch {
    return 1
  }
}

function saveProgress(level: number) {
  try {
    localStorage.setItem(
      'cyber-run-progress',
      JSON.stringify({ unlockedLevels: level })
    )
  } catch {
    // The game can still run if browser storage is unavailable.
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [selectedLevel, setSelectedLevel] = useState(1)
  const [unlockedLevels, setUnlockedLevels] = useState(getSavedProgress)
  const [lastScore, setLastScore] = useState(0)
  const [lastDistance, setLastDistance] = useState(0)
  const [completedLevel, setCompletedLevel] = useState(false)

  // Reset campaign progress to Level 1.
  const resetProgress = () => {
    setUnlockedLevels(1)
    saveProgress(1)
  }

  // Start only the currently unlocked level.
  const startLevel = (level: number) => {
    if (level !== unlockedLevels || level < 1 || level > MAX_LEVELS) {
      return
    }

    setSelectedLevel(level)
    setCompletedLevel(false)
    setLastScore(0)
    setLastDistance(0)
    setScreen('game')
  }

  // Player failed any level.
  const handleGameOver = (score: number, distance: number) => {
    setLastScore(score)
    setLastDistance(distance)
    setCompletedLevel(false)

    // Failure resets the campaign to Level 1.
    resetProgress()

    // Show the Game Over artwork.
    setScreen('results')
  }

  // Player successfully completed a level.
  const handleLevelComplete = (score: number, distance: number) => {
    setLastScore(score)
    setLastDistance(distance)
    setCompletedLevel(true)

    if (selectedLevel === MAX_LEVELS) {
      // Final victory: restart the campaign from Level 1.
      resetProgress()
      setScreen('results')
      return
    }

    // Unlock exactly the next level.
    const nextLevel = selectedLevel + 1

    setUnlockedLevels(nextLevel)
    saveProgress(nextLevel)

    setScreen('results')
  }

  // Return from a result screen to Mission Select.
  const leaveResults = () => {
    setScreen('levels')
  }

  if (screen === 'home') {
    return (
      <HomePage
        onPlay={() => setScreen('levels')}
        onLevels={() => setScreen('levels')}
        onScores={() => setScreen('scores')}
        onSettings={() => setScreen('settings')}
      />
    )
  }

  if (screen === 'levels') {
    return (
      <LevelSelectPage
        unlockedLevels={unlockedLevels}
        onBack={() => setScreen('home')}
        onPlay={startLevel}
      />
    )
  }

  if (screen === 'game') {
    return (
      <GamePage
        level={selectedLevel}
        onBack={() => setScreen('levels')}
        onGameOver={handleGameOver}
        onLevelComplete={handleLevelComplete}
      />
    )
  }

  if (screen === 'results') {
    const isFinalVictory =
      completedLevel && selectedLevel === MAX_LEVELS

    // LEVEL 5: FINAL VICTORY
    if (isFinalVictory) {
      return (
        <ScreenPage
          variant="victory"
          title="GAME COMPLETED"
          description="AI TERMINATED. YOU SURVIVED ALL FIVE SECTORS AND SAVED THE CITY."
          score={lastScore}
          distance={lastDistance}
          buttonLabel="RESTART FROM LEVEL 1"
          onBack={leaveResults}
        />
      )
    }

    // LEVEL 1–4: LEVEL COMPLETED
    if (completedLevel) {
      return (
        <ScreenPage
          variant="complete"
          title="SECTOR CLEARED"
          description={`LEVEL ${selectedLevel} COMPLETED. FINAL SCORE: ${lastScore.toLocaleString()}. LEVEL ${selectedLevel + 1} IS NOW AVAILABLE. YOUR PREVIOUS LEVEL IS LOCKED.`}
          buttonLabel="CONTINUE TO NEXT LEVEL"
          onBack={leaveResults}
        />
      )
    }

    // ANY LEVEL: GAME OVER
    return (
      <ScreenPage
        variant="gameover"
        title="GAME OVER"
        description={`RUN FAILED IN SECTOR ${String(selectedLevel).padStart(2, '0')}. FINAL SCORE: ${lastScore.toLocaleString()}. YOUR CAMPAIGN HAS BEEN RESET. ONLY LEVEL 1 IS NOW AVAILABLE.`}
        score={lastScore}
        distance={lastDistance}
        buttonLabel="RETURN TO LEVEL 1"
        onBack={leaveResults}
      />
    )
  }

  if (screen === 'scores') {
    return (
      <ScreenPage
        title="HIGH SCORES"
        description="Your survival records will be available here soon."
        onBack={() => setScreen('home')}
      />
    )
  }

  return (
    <ScreenPage
      title="SETTINGS"
      description="Sound, difficulty and gameplay options are coming soon."
      onBack={() => setScreen('home')}
    />
  )
}
