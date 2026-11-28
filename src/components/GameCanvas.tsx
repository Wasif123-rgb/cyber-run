
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import Phaser from 'phaser'
import RunnerScene from '../game/scenes/RunnerScene'
import { LEVELS } from '../game/config/levelConfig'

interface GameCanvasProps {
  level: number
  onGameOver: (score: number, distance: number) => void
  onLevelComplete: (score: number, distance: number) => void
}

interface HudData {
  score: number
  distance: number
  health: number
  level: number
}

const DIFFICULTIES: Record<number, string> = {
  1: 'EASY',
  2: 'NORMAL',
  3: 'HARD',
  4: 'EXTREME',
  5: 'EXTREME',
}

export default function GameCanvas({
  level,
  onGameOver,
  onLevelComplete,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)

  const gameOverRef = useRef(onGameOver)
  const levelCompleteRef = useRef(onLevelComplete)

  const hudRef = useRef<HudData>({
    score: 0,
    distance: 0,
    health: 3,
    level,
  })

  const currentLevel = LEVELS.find((item) => item.id === level)
  const levelName = currentLevel?.name ?? 'NEON DISTRICT'
  const difficulty = DIFFICULTIES[level] ?? 'EASY'
  const goal = currentLevel?.goal ?? 150

  const [hud, setHud] = useState<HudData>({
    score: 0,
    distance: 0,
    health: 3,
    level,
  })

  const [paused, setPaused] = useState(false)
  const [result, setResult] = useState<'gameover' | 'complete' | null>(null)

  useEffect(() => {
    gameOverRef.current = onGameOver
    levelCompleteRef.current = onLevelComplete
  }, [onGameOver, onLevelComplete])

  useEffect(() => {
    if (!containerRef.current) return

    const initialHud: HudData = {
      score: 0,
      distance: 0,
      health: 3,
      level,
    }

    hudRef.current = initialHud
    setHud(initialHud)
    setPaused(false)
    setResult(null)

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 960,
      height: 540,
      parent: containerRef.current,
      backgroundColor: '#030817',
      scene: [],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        antialias: true,
        pixelArt: false,
      },
    })

    gameRef.current = game

    const handleHud = (data: HudData) => {
      hudRef.current = data
      setHud(data)
    }

    const handlePause = () => setPaused(true)
    const handleResume = () => setPaused(false)

    // GAME OVER: pass the final score and latest distance.
    const handleGameOver = (data: { score: number; distance?: number }) => {
      setResult('gameover')

      const finalDistance =
        data.distance ?? hudRef.current.distance

      gameOverRef.current(data.score, finalDistance)
    }

    // LEVEL COMPLETE: pass the final score and distance.
    const handleLevelComplete = (data: {
      score: number
      distance?: number
    }) => {
      setResult('complete')

      const finalDistance =
        data.distance ?? hudRef.current.distance

      levelCompleteRef.current(data.score, finalDistance)
    }

    game.events.on('hud-update', handleHud)
    game.events.on('run-paused', handlePause)
    game.events.on('run-resumed', handleResume)
    game.events.on('run-ended', handleGameOver)
    game.events.on('level-completed', handleLevelComplete)

    game.events.once(Phaser.Core.Events.READY, () => {
      game.scene.add('RunnerScene', RunnerScene)
      game.scene.start('RunnerScene', { level })
    })

    return () => {
      game.events.off('hud-update', handleHud)
      game.events.off('run-paused', handlePause)
      game.events.off('run-resumed', handleResume)
      game.events.off('run-ended', handleGameOver)
      game.events.off('level-completed', handleLevelComplete)

      game.destroy(true)
      gameRef.current = null
    }
  }, [level])

  const sendControl = (event: string) => {
    gameRef.current?.events.emit(event)
  }

  const startCrouch = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    sendControl('control-crouch-start')
  }

  const stopCrouch = () => {
    sendControl('control-crouch-end')
  }

  const progress = Math.min((hud.score / goal) * 100, 100)

  const missionLabel =
    level === 4
      ? 'DATA STORM // TARGET'
      : level === 3
        ? 'CYBER CORE // TARGET'
        : 'MISSION TARGET'

  return (
    <div className={`game-stage level-${level}-stage`}>
      <div ref={containerRef} className="game-container" />

      {/* GAME HUD */}
      <div className="game-hud">
        <div className="hud-top-left">
          <button
            className="hud-pause"
            onClick={() => sendControl('control-pause')}
            aria-label={paused ? 'Resume game' : 'Pause game'}
          >
            {paused ? '▶' : 'Ⅱ'}
          </button>

          <div
            className="hud-health"
            role="status"
            aria-label={`${hud.health} of 3 lives remaining`}
          >
            <span className="health-heart">♥</span>

            <div className="health-bars">
              {[0, 1, 2].map((item) => (
                <span
                  key={item}
                  className={
                    item < hud.health
                      ? 'health-unit active'
                      : 'health-unit'
                  }
                />
              ))}
            </div>

            <span className="health-count">
              {hud.health}/3
            </span>
          </div>
        </div>

        {/* LEVEL TITLE */}
        <div className="hud-level-title">
          <span>
            SECTOR {String(level).padStart(2, '0')} // {difficulty}
          </span>

          <strong>{levelName}</strong>

          {(level === 3 || level === 4) && (
            <small>
              // {currentLevel?.subtitle} //
            </small>
          )}
        </div>

        {/* SCORE AND DISTANCE */}
        <div className="hud-stats">
          <div className="hud-stat">
            <span className="stat-icon score-icon">★</span>
            <span className="stat-label">SCORE</span>
            <strong>{hud.score.toLocaleString()}</strong>
          </div>

          <div className="hud-stat">
            <span className="stat-icon distance-icon">●</span>
            <span className="stat-label">DISTANCE</span>
            <strong>{hud.distance} m</strong>
          </div>
        </div>
      </div>

      {/* MISSION PROGRESS */}
      <div className="game-objective">
        <span>{missionLabel}</span>

        <strong>
          {hud.score} / {goal}
        </strong>

        <div className="objective-progress">
          <div
            className="objective-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* MOBILE CONTROLS */}
      <div className="game-touch-controls">
        <div className="movement-controls">
          <button
            onClick={() => sendControl('control-left')}
            aria-label="Move left"
          >
            ‹‹
          </button>

          <button
            onClick={() => sendControl('control-right')}
            aria-label="Move right"
          >
            ››
          </button>
        </div>

        <div className="action-controls">
          <button
            className="crouch-control"
            onPointerDown={startCrouch}
            onPointerUp={stopCrouch}
            onPointerCancel={stopCrouch}
            onLostPointerCapture={stopCrouch}
            onContextMenu={(event) => event.preventDefault()}
            aria-label="Hold to slide"
          >
            ↓
            <span>SLIDE</span>
          </button>

          <button
            className="jump-control"
            onClick={() => sendControl('control-jump')}
            aria-label="Jump"
          >
            ↑
            <span>JUMP</span>
          </button>
        </div>
      </div>

      {/* PAUSE SCREEN */}
      {paused && !result && (
        <div className="game-state-overlay">
          <div className="game-state-panel">
            <h2>RUN PAUSED</h2>
            <p>Take a breath. The city is waiting.</p>

            <button onClick={() => sendControl('control-pause')}>
              RESUME RUN
            </button>
          </div>
        </div>
      )}

      {/* EXISTING IN-GAME RESULT OVERLAY */}
      {result && (
        <div className="game-state-overlay">
          <div className="game-state-panel">
            <h2>
              {result === 'complete'
                ? 'SECTOR CLEARED'
                : 'RUN TERMINATED'}
            </h2>

            <p>MISSION: {levelName}</p>
            <p>FINAL SCORE: {hud.score.toLocaleString()}</p>
            <p>DISTANCE: {hud.distance} m</p>

            {result === 'gameover' && (
              <p className="result-lives">
                ALL LIVES LOST — 0/3
              </p>
            )}

            {result === 'complete' && (
              <p className="result-lives">
                MISSION TARGET ACHIEVED
              </p>
            )}

            <button onClick={() => sendControl('control-restart')}>
              RETRY RUN
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
