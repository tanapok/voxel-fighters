import { AmmoType, LevelConfig, ShipFrame, VoxelColor, VoxelConfig } from './types';

// Voxel Properties
export const VOXEL_STATS: Record<number, VoxelConfig> = {
  [VoxelColor.RED]: { hp: 1, color: '#ef4444', score: 10 },
  [VoxelColor.WHITE]: { hp: 2, color: '#e5e7eb', score: 20 },
  [VoxelColor.BLUE]: { hp: 4, color: '#3b82f6', score: 40 },
  [VoxelColor.PURPLE]: { hp: 8, color: '#a855f7', score: 80 },
  [VoxelColor.GOLD]: { hp: 16, color: '#eab308', score: 160 },
  [VoxelColor.CORE]: { hp: 3, color: '#ec4899', score: 1000 },
};

export const STARTER_FRAME_ID = 'frame_fighter';

// --- LEVELS ---

export const GAME_LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Sector Alpha',
    description: 'Initial contact. Light resistance.',
    difficultyMult: 1.0,
    firstClearReward: 1000,
    bossColorTheme: VoxelColor.RED
  },
  {
    id: 2,
    name: 'Sector Beta',
    description: 'Enemy reinforcements detected.',
    difficultyMult: 1.5,
    firstClearReward: 2500,
    bossColorTheme: VoxelColor.BLUE
  },
  {
    id: 3,
    name: 'Sector Gamma',
    description: 'Heavy fortress ahead.',
    difficultyMult: 2.5,
    firstClearReward: 5000,
    bossColorTheme: VoxelColor.PURPLE
  },
  {
    id: 4,
    name: 'The Core',
    description: 'Total annihilation imminent.',
    difficultyMult: 4.0,
    firstClearReward: 10000,
    bossColorTheme: VoxelColor.GOLD
  },
  // NEW LEVELS
  {
    id: 5,
    name: 'Neon Rain',
    description: 'High velocity hostiles inbound.',
    difficultyMult: 5.5,
    firstClearReward: 15000,
    bossColorTheme: VoxelColor.BLUE
  },
  {
    id: 6,
    name: 'Iron Wall',
    description: 'Penetrate the orbital defense grid.',
    difficultyMult: 7.0,
    firstClearReward: 20000,
    bossColorTheme: VoxelColor.PURPLE
  },
  {
    id: 7,
    name: 'The Hive',
    description: 'Endless swarm detected.',
    difficultyMult: 8.5,
    firstClearReward: 30000,
    bossColorTheme: VoxelColor.RED
  },
  {
    id: 8,
    name: 'Event Horizon',
    description: 'Defeat the Omega Unit.',
    difficultyMult: 10.0,
    firstClearReward: 50000,
    bossColorTheme: VoxelColor.GOLD
  }
];

// --- FRAMES ---

export const SHIP_FRAMES: ShipFrame[] = [
  {
    id: STARTER_FRAME_ID,
    name: 'Interceptor',
    description: 'Balanced standard fighter.',
    cost: 0,
    speed: 5,
    design: [
      [0, 0, 0, 2, 0, 0, 0],
      [0, 0, 3, 2, 3, 0, 0],
      [0, 2, 3, 4, 3, 2, 0],
      [2, 3, 4, 6, 4, 3, 2],
      [2, 3, 4, 4, 4, 3, 2],
      [2, 3, 3, 2, 3, 3, 2],
      [0, 2, 0, 0, 0, 2, 0],
      [0, 4, 0, 0, 0, 4, 0],
    ]
  },
  {
    id: 'frame_tank',
    name: 'Heavy Fortress',
    description: 'High durability, slow movement.',
    cost: 5000,
    speed: 3,
    design: [
      [0, 0, 4, 5, 4, 0, 0],
      [0, 4, 5, 5, 5, 4, 0],
      [4, 5, 5, 6, 5, 5, 4],
      [4, 5, 5, 5, 5, 5, 4],
      [4, 4, 4, 4, 4, 4, 4],
      [0, 3, 0, 3, 0, 3, 0],
    ]
  },
  {
    id: 'frame_dart',
    name: 'Void Dart',
    description: 'Fast, minimalist design.',
    cost: 2500,
    speed: 8,
    design: [
      [0, 0, 3, 0, 0],
      [0, 3, 6, 3, 0],
      [3, 3, 3, 3, 3],
      [0, 2, 0, 2, 0],
    ]
  },
  {
    id: 'frame_spectre',
    name: 'X-77 Spectre',
    description: 'Experimental stealth tech. High agility.',
    cost: 12000,
    speed: 7,
    design: [
      [0, 0, 4, 0, 0],
      [0, 4, 4, 4, 0],
      [4, 3, 6, 3, 4],
      [3, 0, 4, 0, 3],
      [3, 0, 4, 0, 3],
      [3, 3, 2, 3, 3],
      [2, 0, 0, 0, 2]
    ]
  },
  {
    id: 'frame_behemoth',
    name: 'Goliath Prime',
    description: 'Ultimate durability. Slow but unstoppable.',
    cost: 25000,
    speed: 3,
    design: [
      [0, 0, 0, 5, 5, 5, 0, 0, 0],
      [0, 0, 5, 5, 5, 5, 5, 0, 0],
      [0, 5, 5, 5, 6, 5, 5, 5, 0],
      [5, 5, 5, 5, 5, 5, 5, 5, 5],
      [5, 4, 5, 4, 5, 4, 5, 4, 5],
      [4, 4, 4, 0, 0, 0, 4, 4, 4],
      [4, 0, 4, 0, 0, 0, 4, 0, 4]
    ]
  }
];

// --- AMMO ---

export const AMMO_TYPES: AmmoType[] = [
  {
    id: 'ammo_basic',
    name: 'Plasma Bolt',
    description: 'Standard Red Voxel (1 HP).',
    cost: 0,
    speed: 12,
    design: [
      [1],
      [1]
    ]
  },
  {
    id: 'ammo_piercing',
    name: 'Crystal Shard',
    description: 'Blue Voxel (4 HP). Durable.',
    cost: 1500,
    speed: 14,
    design: [
      [0, 3, 0],
      [3, 3, 3],
      [0, 3, 0]
    ]
  },
  {
    id: 'ammo_heavy',
    name: 'Obsidian Slab',
    description: 'Purple Voxel (8 HP). Slow but heavy.',
    cost: 4000,
    speed: 8,
    design: [
      [4, 4],
      [4, 4]
    ]
  },
  {
    id: 'ammo_nova',
    name: 'Nova Star',
    description: 'Condensed Gold Voxel energy (16 HP).',
    cost: 8000,
    speed: 10,
    design: [
        [0, 2, 0],
        [2, 5, 2],
        [0, 2, 0]
    ]
  },
  {
    id: 'ammo_void',
    name: 'Void Wave',
    description: 'Wide disruption field. Very fast.',
    cost: 12000,
    speed: 16,
    design: [
        [3, 0, 0, 0, 3],
        [0, 3, 0, 3, 0],
        [0, 0, 3, 0, 0]
    ]
  }
];

export const MAX_UPGRADE_LEVEL = 5;
export const UPGRADE_COST_BASE = 500; 
export const LEVEL_REWARD = 200; 
export const BOSS_REWARD = 1000; 
