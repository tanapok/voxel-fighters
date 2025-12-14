import { AIContext, EnemyDef, VoxelColor, VOXEL_SIZE } from './types';

// --- Movement Patterns ---

const moveStraightDown = (speed: number) => () => ({ x: 0, y: speed });

const moveSineWave = (speed: number, frequency: number, amplitude: number) => (ctx: AIContext) => {
  return {
    x: Math.cos(ctx.frameCount * frequency) * amplitude,
    y: speed
  };
};

const moveTracking = (speed: number) => (ctx: AIContext) => {
  if (!ctx.player) return { x: 0, y: speed };
  const dx = (ctx.player.x + ctx.player.width/2) - (ctx.entity.x + ctx.entity.width/2);
  const vx = Math.sign(dx) * Math.min(Math.abs(dx), speed * 0.5);
  return { x: vx, y: speed };
};

const moveHover = (yLevel: number) => (ctx: AIContext) => {
    let dy = 0;
    if (ctx.entity.y < yLevel) dy = 2;
    else dy = Math.sin(ctx.frameCount * 0.05) * 0.5;
    
    // Side to side
    const dx = Math.sin(ctx.frameCount * 0.02) * 2;
    return { x: dx, y: dy };
};

const moveKamikaze = (speed: number) => (ctx: AIContext) => {
    if (!ctx.player) return { x: 0, y: speed };
    const dx = (ctx.player.x + ctx.player.width/2) - (ctx.entity.x + ctx.entity.width/2);
    const dy = (ctx.player.y + ctx.player.height/2) - (ctx.entity.y + ctx.entity.height/2);
    const angle = Math.atan2(dy, dx);
    return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed };
};

const moveZigZag = (speed: number, period: number) => (ctx: AIContext) => {
    const dir = Math.floor(ctx.frameCount / period) % 2 === 0 ? 1 : -1;
    return { x: dir * speed, y: speed * 0.5 };
};

// --- Fire Patterns ---

const fireStraight = (interval: number) => (ctx: AIContext) => {
    return ctx.frameCount % interval === 0;
};

const fireAimed = (interval: number) => (ctx: AIContext) => {
    if (ctx.frameCount % interval !== 0 || !ctx.player) return false;
    return true; 
};

// --- Enemy Definitions ---

export const ENEMY_REGISTRY: Record<string, EnemyDef> = {
  // 1. SCOUT
  'enemy_scout': {
    id: 'enemy_scout',
    name: 'Scout',
    hp: 1, score: 50, speed: 4,
    design: [[0, 2, 0], [2, 2, 2], [0, 1, 0]],
    movePattern: moveStraightDown(4),
  },

  // 2. DRONE
  'enemy_drone': {
    id: 'enemy_drone',
    name: 'Drone',
    hp: 3, score: 100, speed: 2,
    design: [[3, 0, 3], [3, 3, 3], [0, 1, 0]],
    movePattern: moveTracking(2),
    firePattern: fireStraight(120)
  },

  // 3. WING
  'enemy_wing': {
    id: 'enemy_wing',
    name: 'Wing',
    hp: 4, score: 150, speed: 3,
    design: [[0, 0, 4, 0, 0], [0, 4, 4, 4, 0], [4, 0, 1, 0, 4]],
    movePattern: moveSineWave(2.5, 0.05, 2),
    firePattern: fireAimed(180)
  },

  // 4. TANK
  'enemy_tank': {
    id: 'enemy_tank',
    name: 'Tank',
    hp: 12, score: 300, speed: 1,
    design: [[0, 5, 5, 5, 0], [5, 5, 6, 5, 5], [5, 5, 5, 5, 5], [0, 4, 0, 4, 0]],
    movePattern: moveStraightDown(1),
    firePattern: fireStraight(90)
  },

  // 5. SNIPER
  'enemy_sniper': {
    id: 'enemy_sniper',
    name: 'Sniper',
    hp: 5, score: 250, speed: 3,
    design: [[0, 0, 6, 0, 0], [0, 3, 3, 3, 0], [3, 0, 3, 0, 3], [0, 0, 2, 0, 0]],
    movePattern: moveHover(100),
    firePattern: fireAimed(150)
  },

  // 6. KAMIKAZE
  'enemy_kamikaze': {
      id: 'enemy_kamikaze',
      name: 'Dasher',
      hp: 2, score: 150, speed: 6,
      design: [[0,1,0],[1,6,1],[0,2,0]],
      movePattern: moveKamikaze(5)
  },

  // 7. ORBITER
  'enemy_orbiter': {
      id: 'enemy_orbiter',
      name: 'Orbiter',
      hp: 6, score: 200, speed: 3,
      design: [[3,0,3],[0,6,0],[3,0,3]],
      movePattern: (ctx) => ({ x: Math.cos(ctx.frameCount * 0.05) * 4, y: 1.5 }),
      firePattern: fireStraight(60)
  },

  // 8. HEAVY GUNNER
  'enemy_heavy': {
      id: 'enemy_heavy',
      name: 'Heavy Gunner',
      hp: 15, score: 400, speed: 1,
      design: [[4,4,4],[4,6,4],[2,0,2]],
      movePattern: moveStraightDown(0.8),
      firePattern: (ctx) => {
          if (ctx.frameCount % 100 === 0) {
              ctx.spawnProjectile(ctx.entity.x, ctx.entity.y + 20, -2, 4, VoxelColor.RED);
              ctx.spawnProjectile(ctx.entity.x + ctx.entity.width, ctx.entity.y + 20, 2, 4, VoxelColor.RED);
              return true;
          }
          return false;
      }
  },

  // 9. PULSAR
  'enemy_pulsar': {
      id: 'enemy_pulsar',
      name: 'Pulsar',
      hp: 8, score: 250, speed: 2,
      design: [[0,2,0],[2,5,2],[0,2,0],[1,0,1]],
      movePattern: (ctx) => ({ x: 0, y: (Math.sin(ctx.frameCount * 0.1) + 1.5) * 2 }),
      firePattern: fireAimed(120)
  },

  // 10. GHOST
  'enemy_ghost': {
      id: 'enemy_ghost',
      name: 'Ghost',
      hp: 4, score: 300, speed: 4,
      design: [[0,1,1,0],[1,0,0,1],[1,3,3,1]],
      movePattern: moveZigZag(3, 40)
  },

  // --- NEW ENEMIES ---
  
  // 0. STATIC MINE (Projectiles are now entities)
  'enemy_static_mine': {
      id: 'enemy_static_mine',
      name: 'Void Mine',
      hp: 1, score: 10, speed: 1.5,
      // Small cross shape
      design: [
          [0,1,0],
          [1,6,1],
          [0,1,0]
      ],
      // Drifts down to simulate "static relative to space"
      movePattern: moveStraightDown(1.5), 
  },

  // 11. MINE LAYER: Drops mine entities
  'enemy_mine_layer': {
      id: 'enemy_mine_layer',
      name: 'Miner',
      hp: 6, score: 250, speed: 2,
      design: [[2,2,2],[2,4,2],[0,2,0]],
      movePattern: (ctx) => ({ x: Math.sin(ctx.frameCount * 0.02) * 2, y: 1.5 }),
      customUpdate: (ctx) => {
          if (ctx.frameCount % 100 === 0) {
               // Spawn a mine ENTITY instead of a bullet
               // Center align: Miner width (24) - Mine width (24) / 2 = 0 offset actually if they are same size
               // But mine is 3x3 (24px)
               ctx.spawnEnemy('enemy_static_mine', ctx.entity.x, ctx.entity.y + ctx.entity.height);
          }
      }
  },

  // 12. BARRIER: Huge front shield
  'enemy_barrier': {
      id: 'enemy_barrier',
      name: 'Aegis',
      hp: 20, score: 400, speed: 0.5,
      design: [
          [5,5,5,5,5],
          [5,5,5,5,5],
          [0,2,6,2,0],
          [0,0,2,0,0]
      ],
      movePattern: moveStraightDown(0.5),
      firePattern: fireStraight(150)
  },

  // 13. LASER JET: Fast shooter
  'enemy_laser_jet': {
      id: 'enemy_laser_jet',
      name: 'Lancer',
      hp: 3, score: 300, speed: 5,
      design: [[0,1,0],[0,3,0],[1,3,1],[0,4,0]],
      movePattern: moveStraightDown(5),
      firePattern: (ctx) => {
           if (ctx.frameCount % 40 === 0) {
               ctx.spawnProjectile(ctx.entity.x + ctx.entity.width/2, ctx.entity.y + 20, 0, 8, VoxelColor.BLUE);
               return true;
           }
           return false;
      }
  },

  // 14. SPRAYER: 3-way shot
  'enemy_sprayer': {
      id: 'enemy_sprayer',
      name: 'Tri-Gun',
      hp: 8, score: 350, speed: 1.5,
      design: [[2,0,2],[2,4,2],[0,2,0]],
      movePattern: moveZigZag(1.5, 60),
      customUpdate: (ctx) => {
          if (ctx.frameCount % 90 === 0) {
              const x = ctx.entity.x + ctx.entity.width/2;
              const y = ctx.entity.y + ctx.entity.height;
              ctx.spawnProjectile(x, y, 0, 4, VoxelColor.WHITE);
              ctx.spawnProjectile(x, y, -1.5, 4, VoxelColor.WHITE);
              ctx.spawnProjectile(x, y, 1.5, 4, VoxelColor.WHITE);
          }
      }
  },

  // 15. CARRIER: Spawns drones
  'enemy_carrier': {
      id: 'enemy_carrier',
      name: 'Hive Carrier',
      hp: 25, score: 600, speed: 0.8,
      design: [[4,2,4],[4,5,4],[4,5,4],[4,2,4]],
      movePattern: moveStraightDown(0.8),
      customUpdate: (ctx) => {
          if (ctx.frameCount % 300 === 0) {
              ctx.spawnEnemy('enemy_scout', ctx.entity.x, ctx.entity.y);
          }
      }
  },


  // --- BOSSES (REMASTERED & UPSCALED) ---

  // BOSS 1-4: Titan (Upscaled)
  'boss_titan': {
    id: 'boss_titan',
    name: 'Titan Class Cruiser',
    hp: 400, 
    score: 10000,
    speed: 1,
    design: [
        [0,0,0,0,0,0,1,1,1,2,2,2,2,1,1,1,0,0,0,0,0,0],
        [0,0,0,0,1,1,2,2,2,5,5,5,5,2,2,2,1,1,0,0,0,0],
        [0,0,0,1,2,5,5,5,5,6,6,6,6,5,5,5,5,2,1,0,0,0],
        [0,0,1,2,5,5,5,4,4,6,6,6,6,4,4,5,5,5,2,1,0,0],
        [0,1,2,5,5,4,4,4,4,5,5,5,5,4,4,4,4,5,5,2,1,0],
        [1,2,5,5,4,4,3,3,3,5,5,5,5,3,3,3,4,4,5,5,2,1],
        [1,5,5,4,4,0,3,3,3,5,5,5,5,3,3,3,0,4,4,5,5,1],
        [1,5,4,4,0,0,0,3,3,5,5,5,5,3,3,0,0,0,4,4,5,1],
        [0,2,2,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,2,2,0],
        [0,2,0,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,2,0],
    ],
    movePattern: (ctx) => {
        const targetY = 120;
        let dy = 0;
        if (ctx.entity.y < targetY) dy = 1.0;
        const entity = ctx.entity;
        if (!entity.data.dir) entity.data.dir = 1;
        if (entity.x + entity.width > ctx.canvasWidth - 20) entity.data.dir = -1;
        if (entity.x < 20) entity.data.dir = 1;
        return { x: entity.data.dir * 1.0, y: dy };
    },
    customUpdate: (ctx) => {
        // Main Cannons
        if (ctx.frameCount % 180 === 0) {
             const cx = ctx.entity.x + ctx.entity.width/2;
             const cy = ctx.entity.y + ctx.entity.height;
             // Heavy center shot
             ctx.spawnProjectile(cx - 10, cy, 0, 5, VoxelColor.PURPLE);
             ctx.spawnProjectile(cx + 10, cy, 0, 5, VoxelColor.PURPLE);
        }
        // Side turrets (Rapid fire)
        if (ctx.frameCount % 20 === 0 && (ctx.frameCount % 200 < 100)) {
             ctx.spawnProjectile(ctx.entity.x + 20, ctx.entity.y + 60, 0, 4, VoxelColor.RED);
             ctx.spawnProjectile(ctx.entity.x + ctx.entity.width - 20, ctx.entity.y + 60, 0, 4, VoxelColor.RED);
        }
    }
  },

  // BOSS 5-6: Construct (Massive Wall)
  'boss_construct': {
      id: 'boss_construct',
      name: 'The Construct',
      hp: 800, score: 20000, speed: 0.5,
      design: [
          [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
          [2,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,2],
          [2,5,6,6,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,5,2],
          [2,5,4,4,5,2,2,2,2,2,2,2,2,2,2,2,2,2,2,5,4,4,5,2],
          [2,5,4,4,5,2,6,6,6,6,6,6,6,6,6,6,6,6,2,5,4,4,5,2],
          [0,5,4,4,0,2,6,6,6,6,6,6,6,6,6,6,6,6,2,0,4,4,5,0],
          [0,2,2,0,0,0,2,2,2,2,0,0,0,0,2,2,2,2,0,0,0,2,2,0],
          [0,2,2,0,0,0,2,2,2,2,0,0,0,0,2,2,2,2,0,0,0,2,2,0]
      ],
      movePattern: (ctx) => {
           let dy = 0;
           if (ctx.entity.y < 100) dy = 0.5;
           else dy = Math.sin(ctx.frameCount * 0.01) * 0.2;
           return { x: Math.sin(ctx.frameCount * 0.01) * 0.5, y: dy };
      },
      customUpdate: (ctx) => {
          // Wall of fire
          if (ctx.frameCount % 150 === 0) {
              for(let i = 0; i < 8; i++) {
                  const x = ctx.entity.x + (ctx.entity.width * (i/8));
                  ctx.spawnProjectile(x, ctx.entity.y + ctx.entity.height, 0, 3, VoxelColor.RED);
              }
          }
          // Homing missiles from sides
          if (ctx.frameCount % 240 === 0) {
               ctx.spawnEnemy('enemy_drone', 20, -20);
               ctx.spawnEnemy('enemy_drone', ctx.canvasWidth - 20, -20);
          }
      }
  },

  // BOSS 7: Swarm Queen (Expanded)
  'boss_swarm_queen': {
      id: 'boss_swarm_queen',
      name: 'Swarm Queen',
      hp: 600, score: 30000, speed: 2,
      design: [
          [0,0,0,0,3,3,3,3,6,6,6,6,3,3,3,3,0,0,0,0],
          [0,0,0,3,3,3,5,5,5,5,5,5,5,5,3,3,3,0,0,0],
          [0,0,3,3,5,5,5,6,6,6,6,6,6,5,5,5,3,3,0,0],
          [0,3,3,5,5,5,5,5,5,5,5,5,5,5,5,5,5,3,3,0],
          [0,3,3,5,5,6,6,5,5,5,5,5,5,6,6,5,5,3,3,0],
          [3,3,3,0,5,5,5,5,5,5,5,5,5,5,5,5,0,3,3,3],
          [3,3,0,0,1,1,0,1,0,1,1,0,1,0,1,1,0,0,3,3],
          [1,0,0,0,1,1,0,0,0,1,1,0,0,0,1,1,0,0,0,1]
      ],
      movePattern: (ctx) => {
          let dy = 0;
          if (ctx.entity.y < 130) dy = 1.0;
          else dy = Math.cos(ctx.frameCount * 0.04) * 1.5;
          return { 
              x: Math.sin(ctx.frameCount * 0.03) * 3, 
              y: dy 
          };
      },
      customUpdate: (ctx) => {
          // Egg Laying (Mines)
          if (ctx.frameCount % 100 === 0) {
              // Spawn entity mine instead of logic mine
              ctx.spawnEnemy('enemy_mine_layer', ctx.entity.x + ctx.entity.width/2, ctx.entity.y + ctx.entity.height);
          }
          // Swarm Call
          if (ctx.frameCount % 300 === 0) {
              ctx.spawnEnemy('enemy_scout', 0, 0);
              ctx.spawnEnemy('enemy_scout', ctx.canvasWidth, 0);
              ctx.spawnEnemy('enemy_scout', ctx.canvasWidth/2, -50);
          }
      }
  },

  // BOSS 8: OMEGA (God-Tier Size)
  'boss_omega': {
      id: 'boss_omega',
      name: 'OMEGA UNIT',
      hp: 1500, score: 100000, speed: 0,
      design: [
          [0,0,0,0,0,2,2,2,2,6,6,6,6,2,2,2,2,0,0,0,0,0],
          [0,0,0,0,2,2,5,5,5,5,5,5,5,5,5,5,2,2,0,0,0,0],
          [0,0,0,2,2,5,5,5,5,6,6,6,6,5,5,5,5,2,2,0,0,0],
          [0,0,2,2,5,5,5,5,5,6,6,6,6,5,5,5,5,5,2,2,0,0],
          [0,2,2,5,5,5,5,5,5,6,6,6,6,5,5,5,5,5,5,2,2,0],
          [0,2,4,4,4,4,4,4,5,5,5,5,5,5,4,4,4,4,4,4,2,0],
          [2,2,4,0,0,0,4,4,4,4,4,4,4,4,4,4,0,0,0,4,2,2],
          [2,0,2,0,0,0,0,4,4,4,4,4,4,4,4,0,0,0,0,2,0,2],
          [0,0,0,0,0,0,0,0,2,6,6,6,6,2,0,0,0,0,0,0,0,0]
      ],
      movePattern: (ctx) => {
           const targetX = (ctx.canvasWidth - ctx.entity.width) / 2;
           const targetY = 120; 
           const dx = (targetX - ctx.entity.x) * 0.05;
           const dy = (targetY - ctx.entity.y) * 0.05;
           return { x: dx, y: dy };
      },
      customUpdate: (ctx) => {
          // Phase 1: Golden Ripple
          if (ctx.frameCount % 40 === 0) {
              const angle = (ctx.frameCount * 0.1) % (Math.PI * 2);
              const cx = ctx.entity.x + ctx.entity.width/2;
              const cy = ctx.entity.y + ctx.entity.height/2;
              for(let i=0; i<4; i++) {
                   const offset = (Math.PI/2) * i;
                   ctx.spawnProjectile(cx, cy, Math.cos(angle+offset)*5, Math.sin(angle+offset)*5, VoxelColor.GOLD);
              }
          }
          
          // Phase 2: Death Ray (Vertical heavy stream)
          if (ctx.frameCount % 200 > 150) {
               if (ctx.frameCount % 5 === 0) {
                   ctx.spawnProjectile(ctx.entity.x + ctx.entity.width/2, ctx.entity.y + ctx.entity.height, 0, 8, VoxelColor.PURPLE);
               }
          }

          // Phase 3: Guardians
          if (ctx.frameCount % 800 === 0) {
               ctx.spawnEnemy('enemy_barrier', 50, -50);
               ctx.spawnEnemy('enemy_barrier', ctx.canvasWidth - 100, -50);
          }
      }
  }
};
