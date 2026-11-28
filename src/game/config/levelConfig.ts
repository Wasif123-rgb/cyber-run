
export type ObstacleType =
  | 'barrier'
  | 'drone'
  | 'laser'
  | 'orb'
  | 'turret'
  | 'thunder-gate'
  | 'storm-drone'
  | 'plasma-turret'
  | 'corrupted-mine'
  | 'server-debris'
  | 'storm-spikes'
  | 'storm-platform'
  | 'ai-laser-wall'
  | 'hunter-drone'
  | 'ai-cannon'
  | 'core-mine'
  | 'falling-debris'

export interface LevelConfig {
  id: number
  name: string
  theme: string
  subtitle: string
  sky: string
  accent: number
  speed: number
  spawnDelay: number
  jumpHeight: number
  obstacleTypes: ObstacleType[]
  goal: number
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'NEON DISTRICT',
    theme: 'neon',
    subtitle: 'ESCAPE THROUGH THE CITY',
    sky: '#07131e',
    accent: 0x00eaff,
    speed: 350,
    spawnDelay: 1700,
    jumpHeight: 650,
    obstacleTypes: ['barrier', 'drone'],
    goal: 150,
  },
  {
    id: 2,
    name: 'DARK ALLEY',
    theme: 'alley',
    subtitle: 'NO WAY BACK',
    sky: '#100b20',
    accent: 0xb56cff,
    speed: 400,
    spawnDelay: 1400,
    jumpHeight: 660,
    obstacleTypes: ['barrier', 'drone'],
    goal: 250,
  },
  {
    id: 3,
    name: 'CYBER CORE',
    theme: 'core',
    subtitle: 'BYPASS THE DEFENSE SYSTEM',
    sky: '#06162a',
    accent: 0x41aaff,
    speed: 460,
    spawnDelay: 1200,
    jumpHeight: 680,
    obstacleTypes: ['barrier', 'drone', 'laser', 'orb', 'turret'],
    goal: 400,
  },
  {
    id: 4,
    name: 'DATA STORM',
    theme: 'storm',
    subtitle: 'THE NETWORK IS COLLAPSING',
    sky: '#170c2b',
    accent: 0xc45cff,
    speed: 520,
    spawnDelay: 1000,
    jumpHeight: 710,
    obstacleTypes: [
      'thunder-gate',
      'storm-drone',
      'plasma-turret',
      'corrupted-mine',
      'server-debris',
      'storm-spikes',
      'storm-platform',
    ],
    goal: 600,
  },
  {
    id: 5,
    name: 'THE LAST RUN',
    theme: 'final',
    subtitle: 'TERMINATE THE AI',
    sky: '#160609',
    accent: 0xff174f,
    speed: 590,
    spawnDelay: 850,
    jumpHeight: 750,
    obstacleTypes: [
      'ai-laser-wall',
      'hunter-drone',
      'ai-cannon',
      'core-mine',
      'falling-debris',
    ],
    goal: 750,
  },
]
