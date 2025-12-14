import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameResult, PlayerState, VoxelColor, VOXEL_SIZE, VoxelState, AmmoType, LevelConfig, ScriptEventType } from '../types';
import { VOXEL_STATS, BOSS_REWARD, LEVEL_REWARD, AMMO_TYPES, SHIP_FRAMES } from '../constants';
import { ENEMY_REGISTRY } from '../enemy_defs';
import { LEVEL_SCRIPTS } from '../levels';
import { AudioEngine } from '../audio';

interface GameCanvasProps {
  playerState: PlayerState;
  levelConfig: LevelConfig;
  onGameOver: (result: GameResult, remainingState: (VoxelState | null)[][]) => void;
  onExit: () => void;
}

// Extended Entity interface for the Game Canvas logic
interface Entity {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  type: 'PLAYER' | 'ENEMY' | 'BOSS' | 'BULLET_P' | 'BULLET_E' | 'PARTICLE';
  markedForDeletion: boolean;
  voxels: { x: number; y: number; hp: number; maxHp: number; color: VoxelColor }[]; 
  
  // New Fields for AI
  defId?: string; // Reference to EnemyDef
  hpMaxTotal?: number; // For Boss bar AND Player damage calculation
  hpCurrentTotal?: number;
  data?: any; // Generic storage for AI state (e.g. direction, timers)
  
  color?: string; // Fallback
}

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 800;
const TOUCH_OFFSET_Y = 100;

export const GameCanvas: React.FC<GameCanvasProps> = ({ playerState, levelConfig, onGameOver, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const frameCountRef = useRef(0);
  const entityIdCounter = useRef(0);
  
  // Game State Refs
  const playerRef = useRef<Entity | null>(null);
  const entitiesRef = useRef<Entity[]>([]);
  const keysPressed = useRef<Record<string, boolean>>({});
  const touchTarget = useRef<{x: number, y: number} | null>(null);

  const scoreRef = useRef(0);
  const coinsRef = useRef(0);
  const bossActiveRef = useRef(false);
  const gameActiveRef = useRef(true);
  
  const lastFiredFrameRef = useRef(-100); 
  const [isPaused, setIsPaused] = useState(false);
  const [autoFire, setAutoFire] = useState(false);
  const autoFireRef = useRef(false);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const nextId = () => ++entityIdCounter.current;

  useEffect(() => {
    autoFireRef.current = autoFire;
  }, [autoFire]);

  const initPlayer = useCallback(() => {
    const currentShipState = playerState.frameStates[playerState.equippedFrameId];
    if (!currentShipState) return null;

    const flatVoxels: { x: number; y: number; hp: number; maxHp: number; color: VoxelColor }[] = [];
    let maxX = 0;
    let maxY = 0;
    let coreExists = false;

    currentShipState.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell) {
          const stats = VOXEL_STATS[cell.color];
          flatVoxels.push({
            x: x * VOXEL_SIZE,
            y: y * VOXEL_SIZE,
            hp: cell.hp,
            maxHp: stats.hp, 
            color: cell.color
          });
          if (x * VOXEL_SIZE > maxX) maxX = x * VOXEL_SIZE;
          if (y * VOXEL_SIZE > maxY) maxY = y * VOXEL_SIZE;
          if (cell.color === VoxelColor.CORE) coreExists = true;
        }
      });
    });

    if (!coreExists || flatVoxels.length === 0) return null;

    // Calculate total Max HP for damage percentage calculation
    const totalHp = flatVoxels.reduce((sum, v) => sum + v.maxHp, 0);

    return {
      id: nextId(),
      x: CANVAS_WIDTH / 2 - maxX / 2,
      y: CANVAS_HEIGHT - 150,
      width: maxX + VOXEL_SIZE,
      height: maxY + VOXEL_SIZE,
      vx: 0,
      vy: 0,
      type: 'PLAYER' as const,
      markedForDeletion: false,
      voxels: flatVoxels,
      hpMaxTotal: totalHp,
      data: {}
    };
  }, [playerState.frameStates, playerState.equippedFrameId]);

  // --- Spawning Logic ---

  const spawnEnemy = (defId: string, x: number, y: number) => {
      const def = ENEMY_REGISTRY[defId];
      if (!def) return;

      const diffMult = levelConfig.difficultyMult;
      const voxels: any[] = [];
      let w = 0; let h = 0;

      def.design.forEach((row, ry) => {
          row.forEach((col, rx) => {
              if (col !== 0) {
                  const baseHp = VOXEL_STATS[col].hp;
                  // Apply difficulty to HP
                  const scaledHp = Math.ceil(baseHp * diffMult);
                  voxels.push({
                      x: rx * VOXEL_SIZE,
                      y: ry * VOXEL_SIZE,
                      hp: scaledHp, maxHp: scaledHp,
                      color: col
                  });
                  w = Math.max(w, (rx+1)*VOXEL_SIZE);
                  h = Math.max(h, (ry+1)*VOXEL_SIZE);
              }
          });
      });

      const totalHp = voxels.reduce((sum, v) => sum + v.hp, 0);

      const isBoss = defId.startsWith('boss');
      if (isBoss) bossActiveRef.current = true;

      entitiesRef.current.push({
          id: nextId(),
          defId: defId,
          x: x,
          y: y,
          width: w,
          height: h,
          vx: 0, 
          vy: 0,
          type: isBoss ? 'BOSS' : 'ENEMY',
          markedForDeletion: false,
          voxels: voxels,
          hpMaxTotal: totalHp,
          hpCurrentTotal: totalHp,
          data: {} // Init AI state
      });
  };

  const spawnProjectile = (x: number, y: number, vx: number, vy: number, color: VoxelColor) => {
      entitiesRef.current.push({
          id: nextId(),
          x: x, y: y,
          width: VOXEL_SIZE, height: VOXEL_SIZE,
          vx: vx, vy: vy,
          type: 'BULLET_E',
          markedForDeletion: false,
          voxels: [{ x: 0, y: 0, hp: 1, maxHp: 1, color: color }]
      });
      // AudioEngine.playSfx('ENEMY_SHOOT'); // Optional: can be noisy with too many bullets
  };

  // --- Update Loop ---

  const update = () => {
    if (!canvasRef.current || !gameActiveRef.current) return;
    if (isPaused) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    frameCountRef.current++;
    const entities = entitiesRef.current;
    let player = playerRef.current;

    // 1. Script Processing
    const currentScript = LEVEL_SCRIPTS[levelConfig.id] || LEVEL_SCRIPTS[1];
    const events = currentScript.filter(e => e.frame === frameCountRef.current);
    
    events.forEach(e => {
        switch(e.type) {
            case ScriptEventType.SPAWN:
                if (e.payload?.enemyId) {
                    const count = e.payload.count || 1;
                    const xRatio = e.payload.xRatio ?? 0.5;
                    // Basic spawning at ratio
                    const x = (CANVAS_WIDTH - 32) * xRatio; 
                    spawnEnemy(e.payload.enemyId, x, -50);
                }
                break;
            case ScriptEventType.BOSS_START:
                if (e.payload?.enemyId) {
                    AudioEngine.playBGM('BOSS');
                    spawnEnemy(e.payload.enemyId, CANVAS_WIDTH/2 - 40, -100);
                }
                break;
            case ScriptEventType.WARNING:
                AudioEngine.playSfx('WARNING');
                setWarningMsg(e.payload?.message || "WARNING");
                setTimeout(() => setWarningMsg(null), 3000);
                break;
        }
    });

    // 2. Player Logic
    if (player) {
      const shipConfig = SHIP_FRAMES.find(f => f.id === playerState.equippedFrameId);
      const moveSpeed = shipConfig?.speed || 5;
      let dx = 0; let dy = 0;

      // Input handling
      if (keysPressed.current['ArrowUp']) dy -= moveSpeed;
      if (keysPressed.current['ArrowDown']) dy += moveSpeed;
      if (keysPressed.current['ArrowLeft']) dx -= moveSpeed;
      if (keysPressed.current['ArrowRight']) dx += moveSpeed;

      if (touchTarget.current) {
          const targetX = touchTarget.current.x - player.width / 2;
          const targetY = touchTarget.current.y - player.height / 2 - TOUCH_OFFSET_Y;
          const diffX = targetX - player.x;
          const diffY = targetY - player.y;
          const dist = Math.sqrt(diffX*diffX + diffY*diffY);
          if (dist > 1) {
              const ratio = Math.min(dist, moveSpeed) / dist;
              dx = diffX * ratio;
              dy = diffY * ratio;
          }
      }

      // --- DAMAGE SHAKE LOGIC ---
      let shakeX = 0;
      let shakeY = 0;
      if (player.hpMaxTotal && player.hpMaxTotal > 0) {
          const currentHp = player.voxels.reduce((sum, v) => sum + v.hp, 0);
          const damageRatio = 1 - (currentHp / player.hpMaxTotal);

          // > 50% Damage: Violent, continuous shake
          if (damageRatio > 0.5) {
              shakeX = (Math.random() - 0.5) * 8; // +/- 4px
              shakeY = (Math.random() - 0.5) * 8;
          } 
          // > 30% Damage: Intermittent unstable wobble
          else if (damageRatio > 0.3) {
              if (Math.random() > 0.6) { // 40% chance per frame
                  shakeX = (Math.random() - 0.5) * 4;
                  shakeY = (Math.random() - 0.5) * 4;
              }
          }
      }

      player.x = Math.max(0, Math.min(CANVAS_WIDTH - player.width, player.x + dx + shakeX));
      player.y = Math.max(0, Math.min(CANVAS_HEIGHT - player.height, player.y + dy + shakeY));

      // Player Fire
      const isShooting = autoFireRef.current || keysPressed.current[' '] || keysPressed.current['z'];
      if (isShooting) {
        const cooldownFrames = Math.max(6, 40 - (playerState.selectedFireRate * 6));
        if (frameCountRef.current - lastFiredFrameRef.current >= cooldownFrames) {
          lastFiredFrameRef.current = frameCountRef.current;
          AudioEngine.playSfx('SHOOT');
          const ammoType = AMMO_TYPES.find(a => a.id === playerState.equippedAmmoId) || AMMO_TYPES[0];
          const count = playerState.selectedBulletCount;
          const centerX = player.x + player.width / 2;
          const topY = player.y - 10;
          const bulletSpeed = ammoType.speed;

          const spawnPBullet = (vx: number, vy: number) => {
              const bVoxels: any[] = [];
              let bw = 0; let bh = 0;
              ammoType.design.forEach((row, ry) => {
                  row.forEach((col, rx) => {
                      if (col !== 0) {
                          bVoxels.push({ x: rx*VOXEL_SIZE, y: ry*VOXEL_SIZE, hp: VOXEL_STATS[col].hp, maxHp: VOXEL_STATS[col].hp, color: col });
                          bw = Math.max(bw, (rx+1)*VOXEL_SIZE); bh = Math.max(bh, (ry+1)*VOXEL_SIZE);
                      }
                  });
              });
              entities.push({
                  id: nextId(), x: centerX - bw/2, y: topY, width: bw, height: bh,
                  vx, vy, type: 'BULLET_P', markedForDeletion: false, voxels: bVoxels
              });
          };

          if (count === 1) spawnPBullet(0, -bulletSpeed);
          else if (count === 2) { spawnPBullet(-1, -bulletSpeed); spawnPBullet(1, -bulletSpeed); }
          else {
              const maxAngle = 30; const step = (maxAngle * 2) / (count - 1);
              for (let i = 0; i < count; i++) {
                  const rad = (-maxAngle + i * step - 90) * (Math.PI / 180);
                  spawnPBullet(Math.cos(rad) * bulletSpeed, Math.sin(rad) * bulletSpeed);
              }
          }
        }
      }
    }

    // 3. AI & Updates
    entities.forEach(e => {
        // AI Processing
        if ((e.type === 'ENEMY' || e.type === 'BOSS') && e.defId) {
            const def = ENEMY_REGISTRY[e.defId];
            if (def) {
                const aiCtx = {
                    entity: e,
                    player: player ? { x: player.x, y: player.y, width: player.width, height: player.height } : null,
                    frameCount: frameCountRef.current,
                    spawnProjectile,
                    spawnEnemy,
                    canvasWidth: CANVAS_WIDTH,
                    canvasHeight: CANVAS_HEIGHT
                };

                // Movement
                const move = def.movePattern(aiCtx);
                e.vx = move.x;
                e.vy = move.y;

                // Firing
                if (def.firePattern && def.firePattern(aiCtx)) {
                    // Default aimed shot logic if pattern returns true
                    let vbx = 0; let vby = 4;
                    if (player) {
                         const angle = Math.atan2((player.y + player.height/2) - (e.y + e.height), (player.x + player.width/2) - (e.x + e.width/2));
                         vbx = Math.cos(angle) * 4;
                         vby = Math.sin(angle) * 4;
                    }
                    spawnProjectile(e.x + e.width/2 - 4, e.y + e.height, vbx, vby, VoxelColor.RED);
                }

                // Custom Skills
                if (def.customUpdate) {
                    def.customUpdate(aiCtx);
                }
            }
        }

        // Physics
        e.x += e.vx;
        e.y += e.vy;

        // Cleanup
        if (e.y > CANVAS_HEIGHT + 100 || e.y < -250 || e.x < -100 || e.x > CANVAS_WIDTH + 100) {
            e.markedForDeletion = true;
        }
        // Enhanced Particle Physics
        if (e.type === 'PARTICLE') {
             // Drag effect
             e.vx *= 0.95;
             e.vy *= 0.95;
             // Shrink
             e.width *= 0.92; e.height *= 0.92;
             if (e.width < 0.2) e.markedForDeletion = true;
        }
    });

    // 4. Collision
    const activeEntities = [...(player ? [player] : []), ...entities.filter(e => e.type !== 'PARTICLE')];
    const particlesToAdd: Entity[] = [];

    for (let i = 0; i < activeEntities.length; i++) {
        for (let j = i + 1; j < activeEntities.length; j++) {
            const a = activeEntities[i];
            const b = activeEntities[j];
            const aSide = a.type === 'PLAYER' || a.type === 'BULLET_P' ? 0 : 1;
            const bSide = b.type === 'PLAYER' || b.type === 'BULLET_P' ? 0 : 1;
            if (aSide === bSide) continue;

            if (rectIntersect(a, b)) handleVoxelCollision(a, b, particlesToAdd);
        }
    }
    
    // Check death
    activeEntities.forEach(e => {
        if (e.voxels.length === 0 && e.type !== 'PARTICLE') {
             e.markedForDeletion = true;
             
             if (e.type === 'ENEMY' && e.defId) {
                 const def = ENEMY_REGISTRY[e.defId];
                 scoreRef.current += def ? def.score : 100;
                 coinsRef.current += Math.floor((def ? def.score : 100) / 10);
                 // Explosion particles on death
                 AudioEngine.playSfx('EXPLOSION_SMALL');
                 spawnParticles(e.x + e.width/2, e.y + e.height/2, '#fff', 20, particlesToAdd);
             }
             if (e.type === 'BOSS') {
                 AudioEngine.playSfx('EXPLOSION_LARGE');
                 spawnParticles(e.x + e.width/2, e.y + e.height/2, '#eab308', 50, particlesToAdd);
                 endGame(true);
             }
             if (e.type === 'PLAYER') {
                 AudioEngine.playSfx('EXPLOSION_LARGE');
                 spawnParticles(e.x + e.width/2, e.y + e.height/2, '#3b82f6', 30, particlesToAdd);
                 endGame(false);
             }
        }
    });

    entities.push(...particlesToAdd);
    entitiesRef.current = entities.filter(e => !e.markedForDeletion);
    playerRef.current = player?.markedForDeletion ? null : player;

    // 5. Render
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw grid
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const gridOff = (frameCountRef.current * 2) % 40;
    for (let x = 0; x <= CANVAS_WIDTH; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); }
    for (let y = 0; y <= CANVAS_HEIGHT; y += 40) { ctx.moveTo(0, y + gridOff - 40); ctx.lineTo(CANVAS_WIDTH, y + gridOff - 40); }
    ctx.stroke();

    if (player) renderEntity(ctx, player);
    entitiesRef.current.forEach(e => renderEntity(ctx, e));

    // UI Overlay inside Canvas
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Press Start 2P"';
    ctx.fillText(`SCORE: ${scoreRef.current}`, 20, 30);
    ctx.fillText(`COINS: ${coinsRef.current}`, 20, 55);
    ctx.fillText(`LVL ${levelConfig.id}`, CANVAS_WIDTH - 120, 30);

    if (warningMsg) {
         ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
         ctx.font = '24px "Press Start 2P"';
         const width = ctx.measureText(warningMsg).width;
         ctx.fillText(warningMsg, CANVAS_WIDTH/2 - width/2, CANVAS_HEIGHT/2);
    }
    
    // Boss Health Bar
    const boss = entitiesRef.current.find(e => e.type === 'BOSS');
    if (boss && boss.hpMaxTotal) {
        const currentHp = boss.voxels.reduce((sum, v) => sum + v.hp, 0);
        const percent = Math.max(0, currentHp / boss.hpMaxTotal);
        
        ctx.fillStyle = '#333';
        ctx.fillRect(40, 80, CANVAS_WIDTH - 80, 10);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(40, 80, (CANVAS_WIDTH - 80) * percent, 10);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(40, 80, CANVAS_WIDTH - 80, 10);
        ctx.font = '10px "Press Start 2P"';
        ctx.fillStyle = '#fff';
        ctx.fillText("BOSS INTEGRITY", 40, 70);
    }

    requestRef.current = requestAnimationFrame(update);
  };

  // Systems (Render & Collision Helpers)
  const renderEntity = (ctx: CanvasRenderingContext2D, e: Entity) => {
      if (e.type === 'PARTICLE') {
          ctx.fillStyle = e.color || '#fff';
          // Draw particles
          ctx.fillRect(e.x, e.y, e.width, e.height);
          return;
      }
      e.voxels.forEach(v => {
          const cfg = VOXEL_STATS[v.color];
          const absX = Math.floor(e.x + v.x);
          const absY = Math.floor(e.y + v.y);
          ctx.fillStyle = cfg.color;
          ctx.fillRect(absX, absY, VOXEL_SIZE, VOXEL_SIZE);
          
          // Shading
          ctx.fillStyle = 'rgba(0,0,0,0.2)';
          ctx.fillRect(absX + VOXEL_SIZE - 2, absY, 2, VOXEL_SIZE);
          ctx.fillRect(absX, absY + VOXEL_SIZE - 2, VOXEL_SIZE, 2);

          if (v.color === VoxelColor.CORE) {
              // Pulse effect for core
              const pulse = Math.sin(frameCountRef.current * 0.2) * 0.3 + 0.5;
              ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
              ctx.fillRect(absX + 2, absY + 2, 4, 4);
          }
          if (v.hp < v.maxHp) {
              const damage = v.maxHp - v.hp;
              ctx.fillStyle = '#000';
              const seed = (v.x * 17 + v.y * 13); 
              for(let i=0; i<damage * 2; i++) {
                 const px = (seed + i * 7) % VOXEL_SIZE;
                 const py = (seed + i * 3) % VOXEL_SIZE;
                 ctx.fillRect(absX + px, absY + py, 1, 1);
              }
          }
      });
  };

  const handleVoxelCollision = (a: Entity, b: Entity, particles: Entity[]) => {
      let structureChangedA = false;
      let structureChangedB = false;
      const hitsA = new Set<any>();
      const hitsB = new Set<any>();

      for (const va of a.voxels) {
          const vaRect = { x: a.x + va.x, y: a.y + va.y, w: VOXEL_SIZE, h: VOXEL_SIZE };
          if (!rectIntersectRect(vaRect.x, vaRect.y, VOXEL_SIZE, VOXEL_SIZE, b.x, b.y, b.width, b.height)) continue;
          for (const vb of b.voxels) {
              const vbRect = { x: b.x + vb.x, y: b.y + vb.y, w: VOXEL_SIZE, h: VOXEL_SIZE };
              if (rectIntersectRect(vaRect.x, vaRect.y, VOXEL_SIZE, VOXEL_SIZE, vbRect.x, vbRect.y, VOXEL_SIZE, VOXEL_SIZE)) {
                  hitsA.add(va);
                  hitsB.add(vb);
              }
          }
      }

      if (hitsA.size > 0 || hitsB.size > 0) {
          AudioEngine.playSfx('HIT');
          hitsA.forEach(v => {
              v.hp -= 1; 
              // More particles on hit
              spawnParticles(a.x + v.x + 4, a.y + v.y + 4, VOXEL_STATS[v.color].color, 3, particles);
              if (v.hp <= 0) structureChangedA = true;
          });
          hitsB.forEach(v => {
              v.hp -= 1;
              spawnParticles(b.x + v.x + 4, b.y + v.y + 4, VOXEL_STATS[v.color].color, 3, particles);
              if (v.hp <= 0) structureChangedB = true;
          });
          if (structureChangedA) cleanAndSplit(a, particles);
          if (structureChangedB) cleanAndSplit(b, particles);
      }
  };

  const cleanAndSplit = (e: Entity, particles: Entity[]) => {
      e.voxels = e.voxels.filter(v => v.hp > 0);
      
      const map = new Map<string, any>();
      e.voxels.forEach(v => map.set(`${v.x},${v.y}`, v));
      const visited = new Set<any>();
      const clusters: any[][] = [];

      for (const v of e.voxels) {
          if (visited.has(v)) continue;
          const cluster: any[] = [];
          const stack = [v];
          visited.add(v);
          while (stack.length) {
              const curr = stack.pop()!;
              cluster.push(curr);
              for (let dx = -VOXEL_SIZE; dx <= VOXEL_SIZE; dx += VOXEL_SIZE) {
                  for (let dy = -VOXEL_SIZE; dy <= VOXEL_SIZE; dy += VOXEL_SIZE) {
                      if (dx === 0 && dy === 0) continue;
                      const neighbor = map.get(`${curr.x + dx},${curr.y + dy}`);
                      if (neighbor && !visited.has(neighbor)) {
                          visited.add(neighbor);
                          stack.push(neighbor);
                      }
                  }
              }
          }
          clusters.push(cluster);
      }

      if (clusters.length > 1) {
          const sums = clusters.map(c => ({
              cluster: c,
              hp: c.reduce((acc, v) => acc + v.hp, 0)
          }));
          sums.sort((a, b) => b.hp - a.hp);
          const keep = sums[0].cluster;
          const destroy = sums.slice(1).flatMap(s => s.cluster);
          e.voxels = keep;
          destroy.forEach(v => {
             // Major particles on chunk split
             spawnParticles(e.x + v.x + 4, e.y + v.y + 4, VOXEL_STATS[v.color].color, 6, particles);
          });
      }

      const hasCore = e.voxels.some(v => v.color === VoxelColor.CORE);
      // Boss or Player dies if core is gone or no voxels left
      if ((e.type === 'PLAYER' || e.type === 'BOSS') && !hasCore) {
          e.voxels.forEach(v => spawnParticles(e.x + v.x + 4, e.y + v.y + 4, '#fff', 2, particles));
          e.voxels = [];
      }
      // Regular enemies just die if empty (or could add core logic for them too)
  };

  const rectIntersect = (r1: Entity, r2: Entity) => {
    return r1.x < r2.x + r2.width && 
           r1.x + r1.width > r2.x && 
           r1.y < r2.y + r2.height && 
           r1.y + r1.height > r2.y;
  };

  const rectIntersectRect = (x1:number, y1:number, w1:number, h1:number, x2:number, y2:number, w2:number, h2:number) => {
      return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
  };

  const spawnParticles = (x: number, y: number, color: string, count: number, list: Entity[]) => {
      for(let i=0; i<count; i++) {
          const size = Math.random() * 4 + 2; // Random size 2-6
          list.push({
              id: nextId(),
              x: x, y: y, width: size, height: size,
              vx: (Math.random() - 0.5) * 15, // Faster explosion
              vy: (Math.random() - 0.5) * 15,
              type: 'PARTICLE',
              markedForDeletion: false,
              color: color,
              voxels: []
          });
      }
  };

  const endGame = (won: boolean) => {
      AudioEngine.stopBGM();
      gameActiveRef.current = false;
      const finalCoins = coinsRef.current + (won ? BOSS_REWARD : 0) + (won ? LEVEL_REWARD : 0);
      
      const frameId = playerState.equippedFrameId;
      const currentShipState = playerState.frameStates[frameId];
      if (!currentShipState) return;

      const max = currentShipState.flat().filter(x => x).length; 
      const cur = playerRef.current?.voxels?.length || 0;
      
      const rows = currentShipState.length;
      const cols = currentShipState[0].length;
      const newState: (VoxelState | null)[][] = Array(rows).fill(null).map(() => Array(cols).fill(null));

      playerRef.current?.voxels?.forEach(v => {
          const gx = Math.round(v.x / VOXEL_SIZE);
          const gy = Math.round(v.y / VOXEL_SIZE);
          if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
              newState[gy][gx] = { color: v.color, hp: v.hp };
          }
      });

      onGameOver({
          won,
          coinsEarned: finalCoins,
          bossDefeated: won,
          damageTakenPercent: max > 0 ? Math.max(0, Math.floor(((max - cur) / max) * 100)) : 100,
          firstClearBonus: 0
      }, newState);
  };

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => { 
        if (e.key === 'Escape') {
            setIsPaused(prev => !prev);
        }
        keysPressed.current[e.key] = true; 
    };
    const handleUp = (e: KeyboardEvent) => { keysPressed.current[e.key] = false; };
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
        window.removeEventListener('keydown', handleDown);
        window.removeEventListener('keyup', handleUp);
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
      const touch = e.touches[0];
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
          const scaleX = CANVAS_WIDTH / rect.width;
          const scaleY = CANVAS_HEIGHT / rect.height;
          touchTarget.current = {
              x: (touch.clientX - rect.left) * scaleX,
              y: (touch.clientY - rect.top) * scaleY
          };
      }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
      if (!touchTarget.current) return;
      const touch = e.touches[0];
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
          const scaleX = CANVAS_WIDTH / rect.width;
          const scaleY = CANVAS_HEIGHT / rect.height;
          touchTarget.current = {
              x: (touch.clientX - rect.left) * scaleX,
              y: (touch.clientY - rect.top) * scaleY
          };
      }
  };

  const handleTouchEnd = () => {
      touchTarget.current = null;
  };

  useEffect(() => {
    if (!playerRef.current) {
        playerRef.current = initPlayer();
        if (!playerRef.current) {
            gameActiveRef.current = false;
            setTimeout(() => onGameOver({ 
                won: false, coinsEarned: 0, bossDefeated: false, damageTakenPercent: 0, firstClearBonus: 0
            }, []), 0);
        }
    }
  }, [initPlayer]);

  useEffect(() => {
    if (!isPaused && gameActiveRef.current) {
        requestRef.current = requestAnimationFrame(update);
    }
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPaused]);

  return (
    <div className="relative w-full h-full flex justify-center items-center bg-zinc-900 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="border-4 border-zinc-700 shadow-2xl bg-black"
        style={{ 
            imageRendering: 'pixelated',
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain'
        }}
      />
      <div className="absolute top-4 right-4 z-40">
           <button 
               onClick={() => { AudioEngine.playSfx('UI_CLICK'); setAutoFire(p => !p); }}
               className={`px-4 py-2 border-2 text-xs transition-colors ${autoFire ? 'bg-yellow-500 border-yellow-300 text-black' : 'bg-black/50 border-zinc-500 text-zinc-300'}`}
           >
               AUTO FIRE: {autoFire ? 'ON' : 'OFF'}
           </button>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-zinc-400 font-mono bg-zinc-900/90 px-4 py-2 rounded-full border border-zinc-700 shadow-lg pointer-events-none whitespace-nowrap z-50">
        ARROWS/TOUCH to Move | SPACE to Shoot | ESC to Pause
      </div>

      {isPaused && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 backdrop-blur-sm">
              <h2 className="text-4xl text-white mb-8">PAUSED</h2>
              <div className="space-y-4 flex flex-col w-64">
                  <button 
                      onClick={() => { AudioEngine.playSfx('UI_CLICK'); setIsPaused(false); }}
                      className="px-6 py-3 border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white transition-colors text-sm"
                  >
                      RESUME
                  </button>
                  <button 
                      onClick={() => { AudioEngine.playSfx('UI_CLICK'); onExit(); }}
                      className="px-6 py-3 border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors text-sm"
                  >
                      ABORT MISSION
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};