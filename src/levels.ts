import { LevelConfig, Platform } from './types';

export const CANVAS_WIDTH = 640;
export const CANVAS_HEIGHT = 480;

// Standard border walls:
const BASE_BORDERS: Platform[] = [
  { x: 0, y: CANVAS_HEIGHT - 24, w: CANVAS_WIDTH, h: 24, isWall: true }, // floor
  { x: 0, y: 0, w: CANVAS_WIDTH, h: 16, isWall: true }, // ceiling
  { x: 0, y: 0, w: 16, h: CANVAS_HEIGHT, isWall: true }, // left wall
  { x: CANVAS_WIDTH - 16, y: 0, w: 16, h: CANVAS_HEIGHT, isWall: true }, // right wall
];

export const PRESET_LEVELS: LevelConfig[] = [
  // ROUND 1: Classic Beginner Arena (as in original prompt)
  {
    round: 1,
    themeColor: '#3f51b5',
    accentColor: '#7986cb',
    enemyCount: 4,
    enemyBaseSpeed: 1.6,
    enemySpawns: [
      { x: 120, y: 160 },
      { x: 480, y: 160 },
      { x: 260, y: 70 },
      { x: 220, y: 250 },
      { x: 420, y: 250 }
    ],
    platforms: [
      ...BASE_BORDERS,
      { x: 80, y: 380, w: 180, h: 14 },
      { x: 380, y: 380, w: 180, h: 14 },
      { x: 180, y: 290, w: 280, h: 14 },
      { x: 80, y: 200, w: 180, h: 14 },
      { x: 380, y: 200, w: 180, h: 14 },
      { x: 230, y: 110, w: 180, h: 14 }
    ]
  },

  // ROUND 2: The Stepped Pyramids (Teal Emerald)
  {
    round: 2,
    themeColor: '#00897b',
    accentColor: '#4db6ac',
    enemyCount: 5,
    enemyBaseSpeed: 1.85,
    enemySpawns: [
      { x: 100, y: 120 },
      { x: 500, y: 120 },
      { x: 200, y: 220 },
      { x: 400, y: 220 },
      { x: 300, y: 320 }
    ],
    platforms: [
      ...BASE_BORDERS,
      // Lower row
      { x: 60, y: 390, w: 220, h: 14 },
      { x: 360, y: 390, w: 220, h: 14 },
      // Mid row
      { x: 120, y: 300, w: 160, h: 14 },
      { x: 360, y: 300, w: 160, h: 14 },
      // Central high bridge
      { x: 220, y: 210, w: 200, h: 14 },
      // Top flanks
      { x: 60, y: 120, w: 160, h: 14 },
      { x: 420, y: 120, w: 160, h: 14 }
    ]
  },

  // ROUND 3: The Lattice Chambers (Magenta Neon)
  {
    round: 3,
    themeColor: '#8e24aa',
    accentColor: '#ce93d8',
    enemyCount: 6,
    enemyBaseSpeed: 2.1,
    enemySpawns: [
      { x: 150, y: 100 },
      { x: 450, y: 100 },
      { x: 100, y: 250 },
      { x: 500, y: 250 },
      { x: 280, y: 180 },
      { x: 340, y: 340 }
    ],
    platforms: [
      ...BASE_BORDERS,
      { x: 60, y: 380, w: 150, h: 14 },
      { x: 250, y: 380, w: 140, h: 14 },
      { x: 430, y: 380, w: 150, h: 14 },
      // Middle floors
      { x: 140, y: 290, w: 160, h: 14 },
      { x: 340, y: 290, w: 160, h: 14 },
      // Upper floors
      { x: 60, y: 200, w: 160, h: 14 },
      { x: 420, y: 200, w: 160, h: 14 },
      { x: 240, y: 130, w: 160, h: 14 }
    ]
  },

  // ROUND 4: The Tower of Bubbles (Amber Gold)
  {
    round: 4,
    themeColor: '#d84315',
    accentColor: '#ff8a65',
    enemyCount: 7,
    enemyBaseSpeed: 2.35,
    enemySpawns: [
      { x: 100, y: 90 },
      { x: 500, y: 90 },
      { x: 250, y: 170 },
      { x: 370, y: 170 },
      { x: 150, y: 270 },
      { x: 470, y: 270 },
      { x: 300, y: 360 }
    ],
    platforms: [
      ...BASE_BORDERS,
      { x: 80, y: 390, w: 140, h: 14 },
      { x: 260, y: 370, w: 120, h: 14 },
      { x: 420, y: 390, w: 140, h: 14 },
      { x: 160, y: 280, w: 320, h: 14 },
      { x: 80, y: 190, w: 180, h: 14 },
      { x: 380, y: 190, w: 180, h: 14 },
      { x: 220, y: 100, w: 200, h: 14 }
    ]
  },

  // ROUND 5: Master Maze (Deep Cyan & Ruby)
  {
    round: 5,
    themeColor: '#0277bd',
    accentColor: '#4fc3f7',
    enemyCount: 8,
    enemyBaseSpeed: 2.6,
    enemySpawns: [
      { x: 120, y: 80 },
      { x: 500, y: 80 },
      { x: 200, y: 160 },
      { x: 420, y: 160 },
      { x: 100, y: 260 },
      { x: 520, y: 260 },
      { x: 240, y: 340 },
      { x: 380, y: 340 }
    ],
    platforms: [
      ...BASE_BORDERS,
      { x: 60, y: 390, w: 160, h: 14 },
      { x: 260, y: 390, w: 120, h: 14 },
      { x: 420, y: 390, w: 160, h: 14 },
      { x: 140, y: 300, w: 140, h: 14 },
      { x: 360, y: 300, w: 140, h: 14 },
      { x: 60, y: 210, w: 200, h: 14 },
      { x: 380, y: 210, w: 200, h: 14 },
      { x: 180, y: 120, w: 280, h: 14 }
    ]
  }
];

export function getLevelConfig(round: number): LevelConfig {
  const index = (round - 1) % PRESET_LEVELS.length;
  const base = PRESET_LEVELS[index];
  const cycle = Math.floor((round - 1) / PRESET_LEVELS.length);

  return {
    ...base,
    round,
    enemyCount: Math.min(10, base.enemyCount + cycle),
    enemyBaseSpeed: base.enemyBaseSpeed + cycle * 0.3
  };
}
