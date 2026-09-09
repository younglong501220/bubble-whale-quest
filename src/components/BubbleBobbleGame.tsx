import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Platform,
  PlayerState,
  EnemyState,
  BubbleState,
  FruitState,
  ParticleState,
  FloatingTextState,
  FruitType
} from '../types';
import { getLevelConfig, CANVAS_WIDTH, CANVAS_HEIGHT } from '../levels';
import { playSound } from '../audio';

interface BubbleBobbleGameProps {
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  round: number;
  setRound: React.Dispatch<React.SetStateAction<number>>;
  lives: number;
  setLives: React.Dispatch<React.SetStateAction<number>>;
  highScore: number;
  setHighScore: React.Dispatch<React.SetStateAction<number>>;
  isPaused: boolean;
  setIsPaused: React.Dispatch<React.SetStateAction<boolean>>;
  gameOver: boolean;
  setGameOver: React.Dispatch<React.SetStateAction<boolean>>;
  isCrtEnabled: boolean;
  virtualActions: {
    left: boolean;
    right: boolean;
    jump: boolean;
    shoot: boolean;
  };
}

const GRAVITY = 0.38;

function rectIntersect(x1: number, y1: number, w1: number, h1: number, x2: number, y2: number, w2: number, h2: number) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

function circleRectIntersect(cx: number, cy: number, cr: number, rx: number, ry: number, rw: number, rh: number) {
  let testX = cx;
  let testY = cy;

  if (cx < rx) testX = rx;
  else if (cx > rx + rw) testX = rx + rw;
  if (cy < ry) testY = ry;
  else if (cy > ry + rh) testY = ry + rh;

  const distX = cx - testX;
  const distY = cy - testY;
  return distX * distX + distY * distY <= cr * cr;
}

const FRUIT_TYPES: { type: FruitType; points: number }[] = [
  { type: 'apple', points: 500 },
  { type: 'banana', points: 700 },
  { type: 'cherry', points: 800 },
  { type: 'watermelon', points: 1000 },
  { type: 'cake', points: 1500 },
  { type: 'diamond', points: 2000 },
];

export const BubbleBobbleGame: React.FC<BubbleBobbleGameProps> = ({
  score,
  setScore,
  round,
  setRound,
  lives,
  setLives,
  highScore,
  setHighScore,
  isPaused,
  setIsPaused,
  gameOver,
  setGameOver,
  isCrtEnabled,
  virtualActions,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Keyboard map
  const keysRef = useRef<{ [code: string]: boolean }>({});
  const animationFrameIdRef = useRef<number | null>(null);

  // Entities stored in refs to prevent React render lag
  const playerRef = useRef<PlayerState>({
    x: 80,
    y: CANVAS_HEIGHT - 60,
    w: 28,
    h: 28,
    vx: 0,
    vy: 0,
    speed: 3.4,
    jumpStrength: -9.0,
    facing: 1,
    onGround: false,
    shootCooldown: 0,
    invincibleTimer: 90,
    shootingAnimTimer: 0,
    walkFrame: 0,
  });

  const enemiesRef = useRef<EnemyState[]>([]);
  const bubblesRef = useRef<BubbleState[]>([]);
  const fruitsRef = useRef<FruitState[]>([]);
  const particlesRef = useRef<ParticleState[]>([]);
  const floatingTextsRef = useRef<FloatingTextState[]>([]);
  const roundClearTimerRef = useRef<number>(0);
  const nextEntityIdRef = useRef<number>(1);

  // Spawn particle sparks
  const spawnParticles = (x: number, y: number, color: string, count = 6) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 1.5 + Math.random() * 2.5;
      particlesRef.current.push({
        id: nextEntityIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 3 + Math.random() * 3,
        life: 0,
        maxLife: 18 + Math.floor(Math.random() * 12),
      });
    }
  };

  // Floating text
  const addFloatingText = (x: number, y: number, text: string, color = '#ffeb3b') => {
    floatingTextsRef.current.push({
      id: nextEntityIdRef.current++,
      x,
      y,
      text,
      color,
      life: 0,
      maxLife: 45,
    });
  };

  // Initialize level
  const initLevel = useCallback((roundNum: number) => {
    const config = getLevelConfig(roundNum);
    bubblesRef.current = [];
    fruitsRef.current = [];
    particlesRef.current = [];
    floatingTextsRef.current = [];
    roundClearTimerRef.current = 0;

    // Reset player position safely
    playerRef.current.x = 80;
    playerRef.current.y = CANVAS_HEIGHT - 60;
    playerRef.current.vx = 0;
    playerRef.current.vy = 0;
    playerRef.current.invincibleTimer = 90;

    // Generate enemies
    const newEnemies: EnemyState[] = [];
    for (let i = 0; i < config.enemyCount; i++) {
      const spawn = config.enemySpawns[i % config.enemySpawns.length];
      newEnemies.push({
        id: nextEntityIdRef.current++,
        x: spawn.x + (Math.random() * 30 - 15),
        y: spawn.y,
        w: 26,
        h: 26,
        speed: config.enemyBaseSpeed + Math.random() * 0.4,
        dir: Math.random() > 0.5 ? 1 : -1,
        vy: 0,
        alive: true,
        isAngry: false,
        angryTimer: 0,
        walkFrame: Math.floor(Math.random() * 10),
        jumpCooldown: 60 + Math.floor(Math.random() * 60),
      });
    }
    enemiesRef.current = newEnemies;
  }, []);

  // Full game reset
  const resetGame = useCallback(() => {
    setScore(0);
    setRound(1);
    setLives(3);
    setGameOver(false);
    initLevel(1);
  }, [initLevel, setGameOver, setLives, setRound, setScore]);

  // Handle keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;

      // Prevent window scroll for game keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'KeyR' && gameOver) {
        resetGame();
      }

      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (!gameOver) {
          setIsPaused((prev) => !prev);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameOver, resetGame, setIsPaused]);

  // Initial wave startup
  useEffect(() => {
    initLevel(1);
  }, [initLevel]);

  // Main game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localRound = round;

    const loop = () => {
      const currentConfig = getLevelConfig(localRound);
      const platforms = currentConfig.platforms;

      // Clear screen with retro dark space
      ctx.fillStyle = '#050512';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw subtle background grid dots for arcade depth
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      for (let x = 20; x < CANVAS_WIDTH; x += 30) {
        for (let y = 20; y < CANVAS_HEIGHT; y += 30) {
          ctx.fillRect(x, y, 2, 2);
        }
      }

      // Draw platforms
      for (const p of platforms) {
        // Platform body
        ctx.fillStyle = currentConfig.themeColor;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        // Platform top highlight
        ctx.fillStyle = currentConfig.accentColor;
        ctx.fillRect(p.x, p.y, p.w, 3);

        // Brick dividers
        if (!p.isWall && p.w > 30) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
          for (let bx = p.x + 30; bx < p.x + p.w; bx += 30) {
            ctx.fillRect(bx, p.y + 3, 2, p.h - 3);
          }
        }
      }

      if (!isPaused && !gameOver) {
        const player = playerRef.current;
        const keys = keysRef.current;

        // --- 1. PLAYER UPDATE ---
        const moveLeft = keys['ArrowLeft'] || keys['KeyA'] || virtualActions.left;
        const moveRight = keys['ArrowRight'] || keys['KeyD'] || virtualActions.right;
        const jumpPressed = keys['ArrowUp'] || keys['KeyW'] || keys['KeyK'] || virtualActions.jump;
        const shootPressed = keys['Space'] || keys['KeyJ'] || virtualActions.shoot;

        if (moveLeft && !moveRight) {
          player.vx = -player.speed;
          player.facing = -1;
          player.walkFrame++;
        } else if (moveRight && !moveLeft) {
          player.vx = player.speed;
          player.facing = 1;
          player.walkFrame++;
        } else {
          player.vx = 0;
        }

        if (jumpPressed && player.onGround) {
          player.vy = player.jumpStrength;
          player.onGround = false;
          playSound('jump');
        }

        // Shoot bubble
        if (player.shootCooldown > 0) player.shootCooldown--;
        if (player.shootingAnimTimer > 0) player.shootingAnimTimer--;

        if (shootPressed && player.shootCooldown === 0) {
          player.shootCooldown = 15;
          player.shootingAnimTimer = 10;
          playSound('shoot');

          bubblesRef.current.push({
            id: nextEntityIdRef.current++,
            x: player.facing === 1 ? player.x + player.w + 6 : player.x - 20,
            y: player.y + 2,
            r: 15,
            vx: player.facing * 7.2,
            vy: 0,
            state: 'shoot',
            timer: 0,
            maxTimer: 460,
            trappedEnemy: null,
          });
        }

        // Gravity and motion
        player.vy += GRAVITY;
        player.x += player.vx;

        // Boundary wrap horizontally or clamp
        if (player.x < 16) player.x = 16;
        if (player.x + player.w > CANVAS_WIDTH - 16) player.x = CANVAS_WIDTH - 16 - player.w;

        // Solid platform collisions
        const prevY = player.y;
        player.y += player.vy;
        player.onGround = false;

        for (const p of platforms) {
          if (p.isWall) {
            // Solid outer boundary wall collision
            if (rectIntersect(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)) {
              if (player.vy > 0 && prevY + player.h <= p.y + 8) {
                player.y = p.y - player.h;
                player.vy = 0;
                player.onGround = true;
              } else if (player.vy < 0 && prevY >= p.y + p.h - 8) {
                player.y = p.y + p.h;
                player.vy = 0;
              }
            }
          } else {
            // One-way floating platform (jump through from below, land from above)
            if (
              player.vy > 0 &&
              prevY + player.h <= p.y + 6 &&
              rectIntersect(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)
            ) {
              player.y = p.y - player.h;
              player.vy = 0;
              player.onGround = true;
            }
          }
        }

        if (player.invincibleTimer > 0) player.invincibleTimer--;

        // --- 2. BUBBLES UPDATE ---
        const bubbles = bubblesRef.current;
        const enemies = enemiesRef.current;

        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.timer++;

          if (b.state === 'shoot') {
            b.x += b.vx;
            b.vx *= 0.88;
            if (Math.abs(b.vx) < 0.35) {
              b.state = 'floating';
            }
          } else {
            // Floating upward with gentle wobble
            b.vy = -0.55;
            b.y += b.vy;
            b.x += Math.sin(b.timer * 0.06) * 0.45;

            // Bounce gently off ceiling
            if (b.y - b.r < 22) {
              b.y = 22 + b.r;
            }
          }

          // Wall containment
          if (b.x - b.r < 18) b.x = 18 + b.r;
          if (b.x + b.r > CANVAS_WIDTH - 18) b.x = CANVAS_WIDTH - 18 - b.r;

          // Catch free enemies
          if (!b.trappedEnemy) {
            for (let eIdx = enemies.length - 1; eIdx >= 0; eIdx--) {
              const e = enemies[eIdx];
              if (circleRectIntersect(b.x, b.y, b.r + 2, e.x, e.y, e.w, e.h)) {
                b.trappedEnemy = e;
                enemies.splice(eIdx, 1);
                playSound('pop');
                spawnParticles(b.x, b.y, '#e040fb', 6);
                break;
              }
            }
          }

          // Player touches/bounces on bubble
          if (circleRectIntersect(b.x, b.y, b.r + 3, player.x, player.y, player.w, player.h)) {
            if (b.trappedEnemy) {
              // POP ENEMY BUBBLE!
              playSound('pop');
              spawnParticles(b.x, b.y, '#ff4081', 12);

              // Select fruit reward
              const fruitMeta = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
              fruitsRef.current.push({
                id: nextEntityIdRef.current++,
                x: b.x - 12,
                y: b.y - 12,
                w: 24,
                h: 24,
                vx: (Math.random() - 0.5) * 2,
                vy: -4,
                type: fruitMeta.type,
                points: fruitMeta.points,
                timer: 0,
                onGround: false,
              });

              const earnPoints = 1000;
              setScore((prev) => {
                const updated = prev + earnPoints;
                setHighScore((hs) => Math.max(hs, updated));
                return updated;
              });
              addFloatingText(b.x, b.y - 10, `+${earnPoints}`, '#ffeb3b');

              // Remove bubble
              bubbles.splice(i, 1);
              continue;
            } else {
              // Empty bubble: Bounce or pop
              if (player.vy > 0 && player.y + player.h <= b.y + 6) {
                // Bounce on bubble!
                player.vy = jumpPressed ? -9.5 : -7.5;
                player.onGround = false;
                playSound('bounce');
                spawnParticles(b.x, b.y + b.r, '#70e0ff', 4);
                bubbles.splice(i, 1);
                continue;
              } else {
                // Pop from side/head
                playSound('pop');
                spawnParticles(b.x, b.y, '#70e0ff', 6);
                bubbles.splice(i, 1);
                continue;
              }
            }
          }

          // Natural bubble timeout
          if (b.timer > b.maxTimer) {
            if (b.trappedEnemy) {
              // Enemy breaks out enraged!
              const escaped = b.trappedEnemy;
              escaped.x = b.x - escaped.w / 2;
              escaped.y = b.y - escaped.h / 2;
              escaped.isAngry = true;
              escaped.speed *= 1.4;
              enemies.push(escaped);
              spawnParticles(b.x, b.y, '#ff1744', 10);
              addFloatingText(b.x, b.y, 'ANGRY!', '#ff1744');
            } else {
              spawnParticles(b.x, b.y, '#70e0ff', 4);
            }
            bubbles.splice(i, 1);
          }
        }

        // --- 3. ENEMIES UPDATE ---
        for (let eIdx = enemies.length - 1; eIdx >= 0; eIdx--) {
          const e = enemies[eIdx];
          e.walkFrame++;
          e.vy += GRAVITY;
          e.x += e.dir * e.speed;

          // Wall bounce
          if (e.x < 18) {
            e.x = 18;
            e.dir = 1;
          } else if (e.x + e.w > CANVAS_WIDTH - 18) {
            e.x = CANVAS_WIDTH - 18 - e.w;
            e.dir = -1;
          }

          const ePrevY = e.y;
          e.y += e.vy;

          // Platform collisions
          for (const p of platforms) {
            if (p.isWall) {
              if (rectIntersect(e.x, e.y, e.w, e.h, p.x, p.y, p.w, p.h)) {
                if (e.vy > 0 && ePrevY + e.h <= p.y + 8) {
                  e.y = p.y - e.h;
                  e.vy = 0;
                }
              }
            } else {
              if (e.vy > 0 && ePrevY + e.h <= p.y + 6 && rectIntersect(e.x, e.y, e.w, e.h, p.x, p.y, p.w, p.h)) {
                e.y = p.y - e.h;
                e.vy = 0;
              }
            }
          }

          // Occasional jump for variety, especially if angry
          if (e.jumpCooldown > 0) e.jumpCooldown--;
          if (e.jumpCooldown === 0 && Math.random() < 0.02) {
            e.vy = -6.5;
            e.jumpCooldown = 90 + Math.floor(Math.random() * 90);
          }

          // Enemy hits player
          if (player.invincibleTimer === 0 && rectIntersect(player.x, player.y, player.w, player.h, e.x, e.y, e.w, e.h)) {
            playSound('hit');
            spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff1744', 16);

            setLives((prevLives) => {
              const newLives = prevLives - 1;
              if (newLives <= 0) {
                setGameOver(true);
                playSound('gameOver');
              } else {
                player.x = 80;
                player.y = CANVAS_HEIGHT - 60;
                player.vx = 0;
                player.vy = 0;
                player.invincibleTimer = 110;
              }
              return newLives;
            });
          }
        }

        // --- 4. FRUITS UPDATE ---
        const fruits = fruitsRef.current;
        for (let fIdx = fruits.length - 1; fIdx >= 0; fIdx--) {
          const f = fruits[fIdx];
          f.timer++;
          f.vy += GRAVITY;
          f.x += f.vx;
          f.vx *= 0.95;

          const fPrevY = f.y;
          f.y += f.vy;

          // Land on platforms
          for (const p of platforms) {
            if (f.vy > 0 && fPrevY + f.h <= p.y + 6 && rectIntersect(f.x, f.y, f.w, f.h, p.x, p.y, p.w, p.h)) {
              f.y = p.y - f.h;
              f.vy = 0;
              f.onGround = true;
            }
          }

          // Boundaries
          if (f.x < 20) f.x = 20;
          if (f.x + f.w > CANVAS_WIDTH - 20) f.x = CANVAS_WIDTH - 20 - f.w;

          // Player eats fruit
          if (rectIntersect(player.x, player.y, player.w, player.h, f.x, f.y, f.w, f.h)) {
            playSound('fruit');
            spawnParticles(f.x + f.w / 2, f.y + f.h / 2, '#ffd600', 10);
            addFloatingText(f.x, f.y - 10, `+${f.points}`, '#00e676');

            setScore((prev) => {
              const updated = prev + f.points;
              setHighScore((hs) => Math.max(hs, updated));
              return updated;
            });

            fruits.splice(fIdx, 1);
            continue;
          }

          // Timeout fruit after 700 frames
          if (f.timer > 700) {
            fruits.splice(fIdx, 1);
          }
        }

        // --- 5. ROUND CLEAR CHECK ---
        const totalEnemiesLeft = enemies.length + bubbles.filter((b) => b.trappedEnemy !== null).length;
        if (totalEnemiesLeft === 0) {
          if (roundClearTimerRef.current === 0) {
            playSound('roundClear');
          }
          roundClearTimerRef.current++;

          if (roundClearTimerRef.current > 110) {
            roundClearTimerRef.current = 0;
            const nextRound = localRound + 1;
            localRound = nextRound;
            setRound(nextRound);
            initLevel(nextRound);
          }
        }
      }

      // --- 6. RENDERING ENTITIES ---

      // Render Bubbles
      for (const b of bubblesRef.current) {
        ctx.save();

        const isTrapped = b.trappedEnemy !== null;
        const isNearEscape = isTrapped && b.timer > 340;
        const flashEscape = isNearEscape && Math.floor(b.timer / 5) % 2 === 0;

        // Bubble fill & stroke
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);

        if (isTrapped) {
          ctx.fillStyle = flashEscape ? 'rgba(255, 30, 30, 0.65)' : 'rgba(233, 30, 99, 0.45)';
          ctx.strokeStyle = flashEscape ? '#ffffff' : '#ff4081';
        } else {
          ctx.fillStyle = 'rgba(64, 224, 255, 0.35)';
          ctx.strokeStyle = '#80d8ff';
        }
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();

        // Bubble glossy reflection
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, Math.PI * 2);
        ctx.fill();

        // Trapped enemy inside
        if (b.trappedEnemy) {
          ctx.save();
          ctx.translate(b.x, b.y);
          // Spin dizzy
          ctx.rotate((b.timer * 0.1) % (Math.PI * 2));

          ctx.fillStyle = b.trappedEnemy.isAngry ? '#ff1744' : '#ab47bc';
          ctx.beginPath();
          ctx.roundRect(-8, -8, 16, 16, 4);
          ctx.fill();

          // Dizzy eyes (X X)
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          // Left X
          ctx.beginPath();
          ctx.moveTo(-5, -4);
          ctx.lineTo(-2, -1);
          ctx.moveTo(-2, -4);
          ctx.lineTo(-5, -1);
          // Right X
          ctx.moveTo(2, -4);
          ctx.lineTo(5, -1);
          ctx.moveTo(5, -4);
          ctx.lineTo(2, -1);
          ctx.stroke();

          ctx.restore();
        }

        ctx.restore();
      }

      // Render Enemies
      for (const e of enemiesRef.current) {
        ctx.save();
        ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
        if (e.dir === -1) ctx.scale(-1, 1);

        // Zen-chan body
        const isAngry = e.isAngry;
        ctx.fillStyle = isAngry ? '#d50000' : '#8e24aa';
        ctx.beginPath();
        ctx.roundRect(-12, -12, 24, 24, 6);
        ctx.fill();

        // Body outline
        ctx.strokeStyle = isAngry ? '#ff8a80' : '#ba68c8';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Big anime eyes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(2, -6, 8, 8);
        ctx.fillStyle = isAngry ? '#ff1744' : '#311b92';
        ctx.fillRect(5, -4, 4, 5);

        // Rotating wind-up key on head
        ctx.fillStyle = '#ffd600';
        const keyAngle = (e.walkFrame * 0.25) % (Math.PI * 2);
        ctx.save();
        ctx.translate(0, -14);
        ctx.rotate(keyAngle);
        ctx.fillRect(-6, -2, 12, 4);
        ctx.fillRect(-2, -5, 4, 10);
        ctx.restore();

        // Feet animation
        const footOffset = Math.sin(e.walkFrame * 0.5) * 3;
        ctx.fillStyle = '#ffb300';
        ctx.fillRect(-8, 10 + footOffset, 6, 4);
        ctx.fillRect(2, 10 - footOffset, 6, 4);

        ctx.restore();
      }

      // Render Fruits
      for (const f of fruitsRef.current) {
        ctx.save();
        // Blinking when close to vanishing
        if (f.timer > 520 && Math.floor(f.timer / 8) % 2 === 0) {
          ctx.restore();
          continue;
        }

        const cx = f.x + f.w / 2;
        const cy = f.y + f.h / 2;

        if (f.type === 'apple') {
          ctx.fillStyle = '#ff1744';
          ctx.beginPath();
          ctx.arc(cx, cy + 2, 10, 0, Math.PI * 2);
          ctx.fill();
          // Stem & leaf
          ctx.fillStyle = '#795548';
          ctx.fillRect(cx - 1, cy - 10, 2, 4);
          ctx.fillStyle = '#00e676';
          ctx.fillRect(cx + 1, cy - 10, 4, 3);
        } else if (f.type === 'banana') {
          ctx.fillStyle = '#ffd600';
          ctx.beginPath();
          ctx.arc(cx - 2, cy - 2, 11, 0.4, Math.PI * 1.25);
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#ffd600';
          ctx.stroke();
        } else if (f.type === 'cherry') {
          // Double cherry
          ctx.fillStyle = '#d50000';
          ctx.beginPath();
          ctx.arc(cx - 5, cy + 4, 6, 0, Math.PI * 2);
          ctx.arc(cx + 5, cy + 4, 6, 0, Math.PI * 2);
          ctx.fill();
          // Stems
          ctx.strokeStyle = '#00c853';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 5, cy - 1);
          ctx.quadraticCurveTo(cx, cy - 8, cx, cy - 8);
          ctx.lineTo(cx + 5, cy - 1);
          ctx.stroke();
        } else if (f.type === 'watermelon') {
          // Slice
          ctx.fillStyle = '#2e7d32';
          ctx.beginPath();
          ctx.arc(cx, cy, 11, 0, Math.PI);
          ctx.fill();
          ctx.fillStyle = '#ff1744';
          ctx.beginPath();
          ctx.arc(cx, cy, 9, 0, Math.PI);
          ctx.fill();
          // Seeds
          ctx.fillStyle = '#000000';
          ctx.fillRect(cx - 4, cy + 4, 2, 2);
          ctx.fillRect(cx + 3, cy + 4, 2, 2);
        } else if (f.type === 'cake') {
          // Sweet cake slice
          ctx.fillStyle = '#ff4081';
          ctx.fillRect(f.x + 2, f.y + 6, 20, 14);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(f.x + 2, f.y + 4, 20, 4);
          // Cherry on top
          ctx.fillStyle = '#d50000';
          ctx.beginPath();
          ctx.arc(cx, f.y + 2, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Diamond / Gem
          ctx.fillStyle = '#00e5ff';
          ctx.beginPath();
          ctx.moveTo(cx, f.y + 2);
          ctx.lineTo(f.x + f.w - 2, cy);
          ctx.lineTo(cx, f.y + f.h - 2);
          ctx.lineTo(f.x + 2, cy);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.restore();
      }

      // Render Player (Bub)
      const player = playerRef.current;
      const isInvincible = player.invincibleTimer > 0;
      const flickerSkip = isInvincible && Math.floor(player.invincibleTimer / 4) % 2 === 0;

      if (!flickerSkip) {
        ctx.save();
        ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
        if (player.facing === -1) ctx.scale(-1, 1);

        // Body (Green dragon)
        ctx.fillStyle = '#2ddc34';
        ctx.beginPath();
        ctx.roundRect(-13, -13, 26, 26, 8);
        ctx.fill();

        // Belly (Light cream/yellow)
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        ctx.ellipse(3, 4, 6, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dorsal spikes (Orange spines)
        ctx.fillStyle = '#ff6d00';
        ctx.beginPath();
        ctx.moveTo(-13, -7);
        ctx.lineTo(-17, -3);
        ctx.lineTo(-13, 1);
        ctx.moveTo(-13, -1);
        ctx.lineTo(-17, 3);
        ctx.lineTo(-13, 7);
        ctx.fill();

        // Tail
        ctx.fillStyle = '#2ddc34';
        ctx.beginPath();
        ctx.moveTo(-12, 6);
        ctx.quadraticCurveTo(-18, 12, -14, 14);
        ctx.lineTo(-10, 11);
        ctx.fill();

        // Big friendly eyes
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(5, -5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(7, -5, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Mouth (open if shooting)
        if (player.shootingAnimTimer > 0) {
          ctx.fillStyle = '#d50000';
          ctx.beginPath();
          ctx.arc(11, 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Cute smile
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(8, 2, 3, 0.2, Math.PI * 0.8);
          ctx.stroke();
        }

        // Stepping feet
        const walkSin = Math.sin(player.walkFrame * 0.4);
        ctx.fillStyle = '#ffab00';
        if (player.onGround) {
          ctx.fillRect(-8, 11 + walkSin * 2, 7, 4);
          ctx.fillRect(2, 11 - walkSin * 2, 7, 4);
        } else {
          // Jumping tucked feet
          ctx.fillRect(-7, 9, 6, 4);
          ctx.fillRect(2, 9, 6, 4);
        }

        ctx.restore();
      }

      // Render Particles
      const particles = particlesRef.current;
      for (let pIdx = particles.length - 1; pIdx >= 0; pIdx--) {
        const p = particles[pIdx];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.life >= p.maxLife) {
          particles.splice(pIdx, 1);
        }
      }

      // Render Floating Text
      const texts = floatingTextsRef.current;
      for (let tIdx = texts.length - 1; tIdx >= 0; tIdx--) {
        const t = texts[tIdx];
        t.life++;
        t.y -= 0.85;

        const alpha = Math.max(0, 1 - t.life / t.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = t.color;
        ctx.font = 'bold 13px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();

        if (t.life >= t.maxLife) {
          texts.splice(tIdx, 1);
        }
      }

      // Render Round Clear Banner
      if (roundClearTimerRef.current > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(0, CANVAS_HEIGHT / 2 - 40, CANVAS_WIDTH, 80);

        ctx.fillStyle = '#ffeb3b';
        ctx.font = '22px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('★ ROUND CLEAR! ★', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

        ctx.fillStyle = '#ffffff';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText('GET READY FOR NEXT STAGE...', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 25);
        ctx.restore();
      }

      // Render Pause Overlay
      if (isPaused) {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.fillStyle = '#ffeb3b';
        ctx.font = '24px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);

        ctx.fillStyle = '#80d8ff';
        ctx.font = '11px "Press Start 2P", monospace';
        ctx.fillText('PRESS [ P ] TO RESUME', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
        ctx.restore();
      }

      // Render Game Over Overlay
      if (gameOver) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 0, 20, 0.85)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        ctx.fillStyle = '#ff1744';
        ctx.font = '32px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

        ctx.fillStyle = '#ffd600';
        ctx.font = '14px "Press Start 2P", monospace';
        ctx.fillText(`FINAL SCORE: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 5);

        ctx.fillStyle = '#ffffff';
        ctx.font = '11px "Press Start 2P", monospace';
        ctx.fillText('PRESS [ R ] OR TAP RESTART', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 45);
        ctx.restore();
      }

      animationFrameIdRef.current = requestAnimationFrame(loop);
    };

    animationFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [
    gameOver,
    initLevel,
    isPaused,
    round,
    score,
    setGameOver,
    setHighScore,
    setLives,
    setRound,
    setScore,
    virtualActions,
  ]);

  return (
    <div className="relative inline-block border-4 border-emerald-500 rounded-lg shadow-[0_0_35px_rgba(45,220,52,0.35)] overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="block max-w-full h-auto aspect-[4/3]"
        style={{ imageRendering: 'pixelated' }}
      />
      {/* Optional CRT Scanlines Effect */}
      {isCrtEnabled && <div className="absolute inset-0 crt-overlay pointer-events-none rounded-lg" />}
    </div>
  );
};
