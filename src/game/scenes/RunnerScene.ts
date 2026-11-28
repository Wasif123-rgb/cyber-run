
import Phaser from 'phaser'
import {
  LEVELS,
  type LevelConfig,
  type ObstacleType,
} from '../config/levelConfig'

interface MovingObject {
  object: Phaser.GameObjects.Image
  type: ObstacleType | 'coin'
  passed: boolean
  baseY?: number
}

export default class RunnerScene extends Phaser.Scene {
  private level!: LevelConfig
  private background!: Phaser.GameObjects.Image
  private player!: Phaser.GameObjects.Sprite
  private obstacles: MovingObject[] = []

  private score = 0
  private distance = 0
  private speed = 0
  private velocityY = 0

  private health = 3
  private damageCooldown = 0
  private blinkTimer = 0
  private scoreText!: Phaser.GameObjects.Text

  private isJumping = false
  private isSliding = false
  private isPaused = false
  private isGameOver = false

  private spawnTimer = 0
  private coinTimer = 0
  private groundY = 450
  private lightningTimer = 0
  private lightningFlash?: Phaser.GameObjects.Rectangle

  private readonly playerX = 130
  private readonly playerWidth = 145
  private readonly playerHeight = 193

  constructor() {
    super('RunnerScene')
  }

  init(data: { level?: number }) {
    this.level =
      LEVELS.find((item) => item.id === data.level) ?? LEVELS[0]

    this.score = 0
    this.distance = 0
    this.speed = this.level.speed
    this.velocityY = 0

    this.health = 3
    this.damageCooldown = 0
    this.blinkTimer = 0

    this.isJumping = false
    this.isSliding = false
    this.isPaused = false
    this.isGameOver = false

    this.spawnTimer = 0
    this.coinTimer = 0
    this.lightningTimer = 0
    this.obstacles = []
    this.lightningFlash = undefined
  }

  preload() {
    // Existing environments
    this.load.image('neon-background', '/neon-district-bg.png')
    this.load.image('dark-alley-background', '/dark-alley-bg.png')
    this.load.image('cyber-core-background', '/cyber-core-bg.png')

    // Level 4: Data Storm
    this.load.image('data-storm-background', '/data-storm-bg.png')

    // Level 5: The Last Run
    this.load.image('last-run-background', '/last-run-bg.png')

    // Player
    this.load.spritesheet('cyber-runner', '/cyber-runner.png', {
      frameWidth: 512,
      frameHeight: 682,
    })

    // Existing obstacles and collectible
    this.load.image('barrier', '/barrier.png')
    this.load.image('drone', '/drone.png')
    this.load.image('coin', '/coin.png')

    // Level 3: Cyber Core
    this.load.image('laser-gate', '/laser-gate.png')
    this.load.image('energy-orb', '/energy-orb.png')
    this.load.image('security-turret', '/security-turret.png')
    this.load.image('cyber-drone', '/cyber-drone.png')
    this.load.image('energy-impact', '/energy-impact.png')

    // Level 4: Data Storm
    this.load.image('thunder-gate', '/thunder-gate.png')
    this.load.image('storm-drone', '/storm-drone.png')
    this.load.image('plasma-turret', '/plasma-turret.png')
    this.load.image('corrupted-mine', '/corrupted-mine.png')
    this.load.image('server-debris', '/server-debris.png')
    this.load.image('storm-spikes', '/storm-spikes.png')
    this.load.image('storm-platform', '/storm-platform.png')

    // Level 5: The Last Run
    this.load.image('ai-laser-wall', '/ai-laser-wall.png')
    this.load.image('hunter-drone', '/hunter-drone.png')
    this.load.image('ai-cannon', '/ai-cannon.png')
    this.load.image('core-mine', '/core-mine.png')
    this.load.image('falling-debris', '/falling-debris.png')
  }

  create() {
    this.groundY = this.scale.height - 90

    this.createBackground()
    this.createPlayer()
    this.createHUD()
    this.registerControls()
    this.emitHUD()

    this.events.once('shutdown', () => {
      this.removeControls()
    })
  }

  private createBackground() {
    const { width, height } = this.scale

    const backgroundKey =
      this.level.id === 5
        ? 'last-run-background'
        : this.level.id === 4
          ? 'data-storm-background'
          : this.level.id === 3
            ? 'cyber-core-background'
            : this.level.id === 2
              ? 'dark-alley-background'
              : 'neon-background'

    this.background = this.add.image(
      width / 2,
      height / 2,
      backgroundKey
    )

    this.background.setDisplaySize(width, height)
    this.background.setDepth(-10)

    // Atmospheric lightning for Level 4 and Level 5
    if (this.level.id === 4 || this.level.id === 5) {
      const flashColor = this.level.id === 5 ? 0xff174f : 0xc7b5ff

      this.lightningFlash = this.add.rectangle(
        width / 2,
        height / 2,
        width,
        height,
        flashColor,
        0
      )

      this.lightningFlash.setDepth(-5)
      this.lightningTimer = Phaser.Math.Between(2500, 5000)
    }
  }

  private createPlayer() {
    if (!this.anims.exists('runner-animation')) {
      this.anims.create({
        key: 'runner-animation',
        frames: this.anims.generateFrameNumbers('cyber-runner', {
          start: 0,
          end: 3,
        }),
        frameRate: 10,
        repeat: -1,
      })
    }

    this.player = this.add.sprite(
      this.playerX,
      this.groundY,
      'cyber-runner',
      0
    )

    this.player.setOrigin(0.5, 1)
    this.player.setDisplaySize(this.playerWidth, this.playerHeight)
    this.player.setDepth(5)
    this.player.play('runner-animation')
  }

  private createHUD() {
    const { width, height } = this.scale

    const accentColor =
      this.level.id === 5
        ? '#ff174f'
        : this.level.id === 4
          ? '#d36aff'
          : this.level.id === 3
            ? '#41aaff'
            : this.level.id === 2
              ? '#d66bff'
              : '#00eaff'

    this.add.text(
      24,
      22,
      `SECTOR ${String(this.level.id).padStart(2, '0')}`,
      {
        fontFamily: 'Orbitron',
        fontSize: '14px',
        color: accentColor,
        letterSpacing: 2,
      }
    ).setDepth(20)

    this.add.text(
      24,
      45,
      this.level.name,
      {
        fontFamily: 'Orbitron',
        fontSize: '10px',
        color: '#c4b5d9',
      }
    ).setDepth(20)

    this.scoreText = this.add.text(
      width - 24,
      22,
      'SCORE 000000',
      {
        fontFamily: 'Orbitron',
        fontSize: '14px',
        color: '#ffffff',
      }
    ).setOrigin(1, 0).setDepth(20)

    this.add.text(
      width / 2,
      22,
      this.level.subtitle,
      {
        fontFamily: 'Orbitron',
        fontSize: '10px',
        color: '#e0d3f5',
      }
    ).setOrigin(0.5, 0).setDepth(20)

    this.add.text(
      24,
      height - 38,
      'SPACE / UP / W - JUMP',
      {
        fontFamily: 'Orbitron',
        fontSize: '10px',
        color: accentColor,
      }
    ).setDepth(20)

    this.add.text(
      width - 24,
      height - 38,
      'DOWN / S - SLIDE',
      {
        fontFamily: 'Orbitron',
        fontSize: '10px',
        color: accentColor,
      }
    ).setOrigin(1, 0).setDepth(20)
  }

  private emitHUD() {
    this.game.events.emit('hud-update', {
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      health: this.health,
      level: this.level.id,
    })
  }

  private jump() {
    if (this.isGameOver || this.isPaused || this.isJumping) return

    this.stopSlide()
    this.velocityY = -this.level.jumpHeight
    this.isJumping = true
  }

  private startSlide() {
    if (
      this.isGameOver ||
      this.isPaused ||
      this.isJumping ||
      this.isSliding
    ) return

    this.isSliding = true
    this.player.setDisplaySize(this.playerWidth, 105)
  }

  private stopSlide() {
    if (!this.isSliding) return

    this.isSliding = false
    this.player.setDisplaySize(
      this.playerWidth,
      this.playerHeight
    )
  }

  private getPlayerBounds(): Phaser.Geom.Rectangle {
    const width = this.isSliding ? 100 : 76
    const height = this.isSliding ? 58 : 125

    return new Phaser.Geom.Rectangle(
      this.playerX - width / 2,
      this.player.y - height,
      width,
      height
    )
  }

  private getObstacleBounds(item: MovingObject): Phaser.Geom.Rectangle {
    const x = item.object.x
    const y = item.object.y

    switch (item.type) {
      // Level 3
      case 'laser':
        return new Phaser.Geom.Rectangle(x - 34, y - 72, 68, 72)

      case 'turret':
        return new Phaser.Geom.Rectangle(x - 34, y - 48, 68, 48)

      case 'orb':
      case 'corrupted-mine':
      case 'core-mine':
        return new Phaser.Geom.Rectangle(x - 24, y - 24, 48, 48)

      case 'drone':
      case 'storm-drone':
      case 'hunter-drone':
        return new Phaser.Geom.Rectangle(x - 34, y - 23, 68, 46)

      // Level 4
      case 'thunder-gate':
        return new Phaser.Geom.Rectangle(x - 40, y - 125, 80, 125)

      case 'plasma-turret':
        return new Phaser.Geom.Rectangle(x - 38, y - 55, 76, 55)

      case 'server-debris':
        return new Phaser.Geom.Rectangle(x - 34, y - 48, 68, 48)

      case 'storm-spikes':
        return new Phaser.Geom.Rectangle(x - 38, y - 43, 76, 43)

      case 'storm-platform':
        return new Phaser.Geom.Rectangle(x - 60, y - 35, 120, 35)

      // Level 5
      case 'ai-laser-wall':
        return new Phaser.Geom.Rectangle(x - 42, y - 130, 84, 130)

      case 'ai-cannon':
        return new Phaser.Geom.Rectangle(x - 42, y - 55, 84, 55)

      case 'falling-debris':
        return new Phaser.Geom.Rectangle(x - 35, y - 45, 70, 70)

      // Existing barrier
      case 'barrier':
      default:
        return new Phaser.Geom.Rectangle(x - 24, y - 52, 48, 52)
    }
  }

  private togglePause() {
    if (this.isGameOver) return

    this.isPaused = !this.isPaused

    if (this.isPaused) {
      this.stopSlide()
      this.player.anims.pause()
      this.game.events.emit('run-paused')
    } else {
      this.player.anims.resume()
      this.game.events.emit('run-resumed')
    }
  }

  private restartRun() {
    if (!this.isGameOver) return

    this.scene.restart({
      level: this.level.id,
    })
  }

  update(_time: number, delta: number) {
    if (this.isGameOver || this.isPaused) return

    const dt = Math.min(delta / 1000, 0.05)

    // Atmospheric lightning flashes for Level 4 and Level 5
    if (
      (this.level.id === 4 || this.level.id === 5) &&
      this.lightningFlash
    ) {
      this.lightningTimer -= delta

      if (this.lightningTimer <= 0) {
        this.lightningFlash.setAlpha(
          this.level.id === 5 ? 0.28 : 0.2
        )

        this.tweens.add({
          targets: this.lightningFlash,
          alpha: 0,
          duration: 260,
          ease: 'Quad.easeOut',
        })

        this.lightningTimer = Phaser.Math.Between(2500, 6000)
      }
    }

    // Temporary protection after taking damage
    if (this.damageCooldown > 0) {
      this.damageCooldown -= delta
      this.blinkTimer += delta

      this.player.setAlpha(
        Math.floor(this.blinkTimer / 100) % 2 === 0 ? 0.3 : 1
      )

      if (this.damageCooldown <= 0) {
        this.damageCooldown = 0
        this.player.setAlpha(1)
      }
    }

    // Jump physics
    this.velocityY += 1800 * dt
    this.player.y += this.velocityY * dt

    if (this.player.y >= this.groundY) {
      this.player.y = this.groundY
      this.velocityY = 0
      this.isJumping = false
    }

    // Obstacle spawning
    this.spawnTimer += delta

    if (this.spawnTimer >= this.level.spawnDelay) {
      this.spawnTimer = 0
      this.spawnObstacle()
    }

    // Coin spawning
    this.coinTimer += delta

    if (this.coinTimer >= 2500) {
      this.coinTimer = 0
      this.spawnCoin()
    }

    this.updateObjects(dt)

    if (this.isGameOver) return

    this.distance += this.speed * dt / 10
    this.score += delta * 0.01

    this.scoreText.setText(
      `SCORE ${String(Math.floor(this.score)).padStart(6, '0')}`
    )

    this.emitHUD()

    if (this.score >= this.level.goal) {
      this.completeLevel()
    }
  }

  private spawnObstacle() {
    const type = Phaser.Utils.Array.GetRandom(
      this.level.obstacleTypes
    )

    const x = this.scale.width + 80
    let obstacle: Phaser.GameObjects.Image

    switch (type) {
      // Level 3: Cyber Core
      case 'laser':
        obstacle = this.add.image(x, this.groundY, 'laser-gate')
        obstacle.setDisplaySize(118, 150)
        obstacle.setOrigin(0.5, 1)
        break

      case 'orb':
        obstacle = this.add.image(
          x,
          this.groundY - Phaser.Math.Between(95, 170),
          'energy-orb'
        )
        obstacle.setDisplaySize(66, 66)
        break

      case 'turret':
        obstacle = this.add.image(x, this.groundY, 'security-turret')
        obstacle.setDisplaySize(118, 90)
        obstacle.setOrigin(0.5, 1)
        break

      // Level 4: Data Storm
      case 'thunder-gate':
        obstacle = this.add.image(x, this.groundY, 'thunder-gate')
        obstacle.setDisplaySize(125, 165)
        obstacle.setOrigin(0.5, 1)
        break

      case 'storm-drone':
        obstacle = this.add.image(
          x,
          this.groundY - Phaser.Math.Between(105, 155),
          'storm-drone'
        )
        obstacle.setDisplaySize(108, 72)
        break

      case 'plasma-turret':
        obstacle = this.add.image(x, this.groundY, 'plasma-turret')
        obstacle.setDisplaySize(120, 100)
        obstacle.setOrigin(0.5, 1)
        break

      case 'corrupted-mine':
        obstacle = this.add.image(
          x,
          this.groundY - Phaser.Math.Between(100, 175),
          'corrupted-mine'
        )
        obstacle.setDisplaySize(70, 70)
        break

      case 'server-debris':
        obstacle = this.add.image(x, this.groundY, 'server-debris')
        obstacle.setDisplaySize(88, 82)
        obstacle.setOrigin(0.5, 1)
        break

      case 'storm-spikes':
        obstacle = this.add.image(x, this.groundY, 'storm-spikes')
        obstacle.setDisplaySize(100, 75)
        obstacle.setOrigin(0.5, 1)
        break

      case 'storm-platform':
        obstacle = this.add.image(
          x,
          this.groundY - 45,
          'storm-platform'
        )
        obstacle.setDisplaySize(150, 65)
        obstacle.setOrigin(0.5, 1)
        break

      // Level 5: The Last Run
      case 'ai-laser-wall':
        obstacle = this.add.image(x, this.groundY, 'ai-laser-wall')
        obstacle.setDisplaySize(125, 170)
        obstacle.setOrigin(0.5, 1)
        break

      case 'hunter-drone':
        obstacle = this.add.image(
          x,
          this.groundY - Phaser.Math.Between(110, 165),
          'hunter-drone'
        )
        obstacle.setDisplaySize(110, 75)
        break

      case 'ai-cannon':
        obstacle = this.add.image(x, this.groundY, 'ai-cannon')
        obstacle.setDisplaySize(120, 100)
        obstacle.setOrigin(0.5, 1)
        break

      case 'core-mine':
        obstacle = this.add.image(
          x,
          this.groundY - Phaser.Math.Between(100, 175),
          'core-mine'
        )
        obstacle.setDisplaySize(72, 72)
        break

      case 'falling-debris':
        obstacle = this.add.image(
          x,
          this.groundY - Phaser.Math.Between(35, 85),
          'falling-debris'
        )
        obstacle.setDisplaySize(90, 90)
        break

      // Existing drone
      case 'drone':
        obstacle = this.add.image(
          x,
          this.groundY - 115,
          this.level.id === 3 ? 'cyber-drone' : 'drone'
        )

        obstacle.setDisplaySize(
          this.level.id === 3 ? 100 : 75,
          this.level.id === 3 ? 65 : 55
        )
        break

      // Existing barrier
      case 'barrier':
      default:
        obstacle = this.add.image(x, this.groundY, 'barrier')
        obstacle.setDisplaySize(65, 65)
        obstacle.setOrigin(0.5, 1)
        break
    }

    obstacle.setDepth(4)

    this.obstacles.push({
      object: obstacle,
      type,
      passed: false,
      baseY: obstacle.y,
    })
  }

  private spawnCoin() {
    const x = this.scale.width + 80
    const y = this.groundY - Phaser.Math.Between(100, 175)

    const coin = this.add.image(x, y, 'coin')

    coin.setDisplaySize(38, 38)
    coin.setDepth(6)

    this.obstacles.push({
      object: coin,
      type: 'coin',
      passed: false,
    })
  }

  private updateObjects(dt: number) {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const item = this.obstacles[i]

      item.object.x -= this.speed * dt

      // Floating movement for airborne hazards
      if (
        [
          'orb',
          'corrupted-mine',
          'storm-drone',
          'hunter-drone',
          'core-mine',
        ].includes(item.type) &&
        item.baseY !== undefined
      ) {
        const isDrone =
          item.type === 'storm-drone' ||
          item.type === 'hunter-drone'

        const amplitude = isDrone ? 9 : 12
        const frequency = isDrone ? 220 : 180

        item.object.y =
          item.baseY + Math.sin(this.time.now / frequency) * amplitude
      }

      const playerBounds = this.getPlayerBounds()

      const objectBounds =
        item.type === 'coin'
          ? item.object.getBounds()
          : this.getObstacleBounds(item)

      // Collect coins
      if (
        item.type === 'coin' &&
        Phaser.Geom.Intersects.RectangleToRectangle(
          playerBounds,
          objectBounds
        )
      ) {
        this.score += 50
        item.object.destroy()
        this.obstacles.splice(i, 1)
        this.emitHUD()
        continue
      }

      // Reward successful dodges
      if (
        item.type !== 'coin' &&
        !item.passed &&
        objectBounds.right < playerBounds.left
      ) {
        item.passed = true
        this.score += 25
      }

      // Obstacle collision
      if (
        item.type !== 'coin' &&
        Phaser.Geom.Intersects.RectangleToRectangle(
          playerBounds,
          objectBounds
        )
      ) {
        if (this.damageCooldown <= 0) {
          item.object.destroy()
          this.obstacles.splice(i, 1)
          this.takeDamage()
          continue
        }
      }

      // Remove objects outside the screen
      if (item.object.x < -120) {
        item.object.destroy()
        this.obstacles.splice(i, 1)
      }
    }
  }

  private takeDamage() {
    if (this.isGameOver || this.damageCooldown > 0) return

    this.health = Math.max(0, this.health - 1)

    if (this.textures.exists('energy-impact')) {
      const impact = this.add.image(
        this.player.x,
        this.player.y - 65,
        'energy-impact'
      )

      impact.setDisplaySize(130, 90)
      impact.setDepth(15)
      impact.setAlpha(0.9)

      this.tweens.add({
        targets: impact,
        alpha: 0,
        scale: 1.35,
        duration: 350,
        onComplete: () => impact.destroy(),
      })
    }

    this.damageCooldown = 1500
    this.blinkTimer = 0
    this.player.setAlpha(0.3)

    this.emitHUD()

    if (this.health <= 0) {
      this.endGame()
    }
  }

  private endGame() {
    if (this.isGameOver) return

    this.isGameOver = true
    this.stopSlide()
    this.player.anims.stop()
    this.player.setAlpha(1)

    const panelColor = this.level.id === 5 ? 0x270510 : 0x071722
    const accentColor = this.level.id === 5 ? 0xff174f : 0xff416a

    this.add.rectangle(
      this.scale.width / 2,
      this.scale.height / 2,
      460,
      170,
      panelColor,
      0.95
    ).setStrokeStyle(2, accentColor, 0.9).setDepth(30)

    this.add.text(
      this.scale.width / 2,
      this.scale.height / 2 - 25,
      this.level.id === 5 ? 'FINAL RUN TERMINATED' : 'RUN TERMINATED',
      {
        fontFamily: 'Orbitron',
        fontSize: '24px',
        color: '#ff416a',
      }
    ).setOrigin(0.5).setDepth(31)

    this.add.text(
      this.scale.width / 2,
      this.scale.height / 2 + 25,
      `SCORE: ${Math.floor(this.score)} - PRESS R TO RETRY`,
      {
        fontFamily: 'Orbitron',
        fontSize: '12px',
        color: '#ffffff',
      }
    ).setOrigin(0.5).setDepth(31)

    this.emitHUD()

    this.game.events.emit('run-ended', {
      level: this.level.id,
      score: Math.floor(this.score),
    })
  }

  private completeLevel() {
    if (this.isGameOver) return

    this.isGameOver = true
    this.stopSlide()
    this.player.anims.stop()
    this.player.setAlpha(1)

    const isFinalLevel = this.level.id === 5
    const panelColor = isFinalLevel ? 0x270510 : 0x071722
    const accentColor = isFinalLevel ? 0xff174f : this.level.accent
    const heading = isFinalLevel ? 'AI TERMINATED' : 'SECTOR CLEARED'
    const headingColor = isFinalLevel ? '#ff174f' : '#00ffb3'

    this.add.rectangle(
      this.scale.width / 2,
      this.scale.height / 2,
      460,
      170,
      panelColor,
      0.95
    ).setStrokeStyle(2, accentColor, 0.9).setDepth(30)

    this.add.text(
      this.scale.width / 2,
      this.scale.height / 2 - 25,
      heading,
      {
        fontFamily: 'Orbitron',
        fontSize: isFinalLevel ? '30px' : '28px',
        color: headingColor,
      }
    ).setOrigin(0.5).setDepth(31)

    this.add.text(
      this.scale.width / 2,
      this.scale.height / 2 + 25,
      isFinalLevel
        ? `FINAL SCORE: ${Math.floor(this.score)} - PRESS ENTER`
        : `SCORE: ${Math.floor(this.score)} - PRESS ENTER`,
      {
        fontFamily: 'Orbitron',
        fontSize: '12px',
        color: '#ffffff',
      }
    ).setOrigin(0.5).setDepth(31)

    this.input.keyboard?.once('keydown-ENTER', () => {
      this.game.events.emit('level-completed', {
        level: this.level.id,
        score: Math.floor(this.score),
      })
    })

    this.emitHUD()
  }

  private registerControls() {
    const keyboard = this.input.keyboard

    if (keyboard) {
      keyboard.on('keydown-UP', this.jump, this)
      keyboard.on('keydown-SPACE', this.jump, this)
      keyboard.on('keydown-W', this.jump, this)

      keyboard.on('keydown-DOWN', this.startSlide, this)
      keyboard.on('keydown-S', this.startSlide, this)

      keyboard.on('keyup-DOWN', this.stopSlide, this)
      keyboard.on('keyup-S', this.stopSlide, this)

      keyboard.on('keydown-ESC', this.togglePause, this)
      keyboard.on('keydown-P', this.togglePause, this)

      keyboard.on('keydown-R', this.restartRun, this)
    }

    this.game.events.on('control-jump', this.jump, this)
    this.game.events.on('control-crouch-start', this.startSlide, this)
    this.game.events.on('control-crouch-end', this.stopSlide, this)
    this.game.events.on('control-pause', this.togglePause, this)
    this.game.events.on('control-restart', this.restartRun, this)
  }

  private removeControls() {
    const keyboard = this.input.keyboard

    if (keyboard) {
      keyboard.off('keydown-UP', this.jump, this)
      keyboard.off('keydown-SPACE', this.jump, this)
      keyboard.off('keydown-W', this.jump, this)

      keyboard.off('keydown-DOWN', this.startSlide, this)
      keyboard.off('keydown-S', this.startSlide, this)

      keyboard.off('keyup-DOWN', this.stopSlide, this)
      keyboard.off('keyup-S', this.stopSlide, this)

      keyboard.off('keydown-ESC', this.togglePause, this)
      keyboard.off('keydown-P', this.togglePause, this)

      keyboard.off('keydown-R', this.restartRun, this)
    }

    this.game.events.off('control-jump', this.jump, this)
    this.game.events.off('control-crouch-start', this.startSlide, this)
    this.game.events.off('control-crouch-end', this.stopSlide, this)
    this.game.events.off('control-pause', this.togglePause, this)
    this.game.events.off('control-restart', this.restartRun, this)
  }
}
