export enum GameState {
  MENU = 'MENU',
  HELP = 'HELP',
  LEVEL_SELECT = 'LEVEL_SELECT',
  GAME = 'GAME',
  RESULT = 'RESULT',
  HANGAR = 'HANGAR',
}

export enum VoxelColor {
  EMPTY = 0,
  RED = 1,    // 1 HP
  WHITE = 2,  // 2 HP
  BLUE = 3,   // 4 HP
  PURPLE = 4, // 8 HP
  GOLD = 5,   // 16 HP
  CORE = 6,   // Heart, Critical
}

export interface VoxelConfig {
  hp: number;
  color: string;
  score: number;
}

export interface VoxelState {
  color: VoxelColor;
  hp: number;
}

export interface ShipFrame {
  id: string;
  name: string;
  description: string;
  cost: number;
  speed: number; 
  design: number[][]; 
}

export interface AmmoType {
  id: string;
  name: string;
  description: string;
  cost: number;
  design: number[][]; 
  speed: number;      
  damageMult?: number; 
}

export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  difficultyMult: number; 
  firstClearReward: number; 
  bossColorTheme: VoxelColor; 
}

export interface PlayerState {
  coins: number;
  ownedFrames: string[];
  ownedAmmo: string[];
  equippedFrameId: string;
  equippedAmmoId: string;
  maxFireRate: number; 
  maxBulletCount: number;
  selectedFireRate: number;
  selectedBulletCount: number;
  frameStates: Record<string, (VoxelState | null)[][]>; 
  highestUnlockedLevel: number;
  claimedLevelRewards: number[]; 
}

export interface GameResult {
  won: boolean;
  coinsEarned: number;
  bossDefeated: boolean;
  damageTakenPercent: number;
  firstClearBonus: number;
}

// --- NEW ARCHITECTURE TYPES ---

// Context passed to enemy AI functions
export interface AIContext {
  entity: any; // The enemy entity itself
  player: { x: number; y: number; width: number; height: number } | null;
  frameCount: number;
  spawnProjectile: (x: number, y: number, vx: number, vy: number, color: VoxelColor) => void;
  spawnEnemy: (defId: string, x: number, y: number) => void; // For summoning
  canvasWidth: number;
  canvasHeight: number;
}

export interface EnemyDef {
  id: string;
  name: string;
  hp: number; // Base HP (scaled by voxels usually, but this can be a multiplier)
  score: number;
  design: number[][]; // Voxel grid
  
  // Behavior Configuration
  speed: number;
  
  // Functions for logic (Code as Configuration)
  // Returns {dx, dy} for this frame
  movePattern: (ctx: AIContext) => { x: number, y: number };
  
  // Returns true if should fire
  firePattern?: (ctx: AIContext) => boolean;
  
  // Custom update logic (e.g. boss phases, summoning)
  customUpdate?: (ctx: AIContext) => void; 
}

export enum ScriptEventType {
  SPAWN = 'SPAWN',
  WAIT = 'WAIT', // Not strictly needed if we use absolute frames, but good for relative
  WARNING = 'WARNING',
  BOSS_START = 'BOSS_START'
}

export interface ScriptEvent {
  frame: number; // When to execute
  type: ScriptEventType;
  payload?: {
    enemyId?: string;
    xRatio?: number; // 0.0 to 1.0 (relative to canvas width)
    count?: number;
    interval?: number;
    message?: string;
  };
}

export type LevelScript = ScriptEvent[];

export const VOXEL_SIZE = 8;
