export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  isWall?: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  speed: number;
  jumpStrength: number;
  facing: 1 | -1;
  onGround: boolean;
  shootCooldown: number;
  invincibleTimer: number;
  shootingAnimTimer: number;
  walkFrame: number;
}

export interface EnemyState {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  dir: 1 | -1;
  vy: number;
  alive: boolean;
  isAngry: boolean;
  angryTimer: number;
  walkFrame: number;
  jumpCooldown: number;
}

export interface BubbleState {
  id: number;
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  state: 'shoot' | 'floating';
  timer: number;
  maxTimer: number;
  trappedEnemy: EnemyState | null;
}

export type FruitType = 'apple' | 'banana' | 'watermelon' | 'cherry' | 'cake' | 'diamond';

export interface FruitState {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  type: FruitType;
  points: number;
  timer: number;
  onGround: boolean;
}

export interface ParticleState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface FloatingTextState {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface LevelConfig {
  round: number;
  themeColor: string;
  accentColor: string;
  platforms: Platform[];
  enemySpawns: { x: number; y: number }[];
  enemyCount: number;
  enemyBaseSpeed: number;
}
