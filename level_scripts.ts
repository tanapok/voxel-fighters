import { LevelScript, ScriptEventType } from './types';

export const LEVEL_1_SCRIPT: LevelScript = [
  // Intro - Scouts
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "SECTOR ALPHA: ENGAGE" } },
  
  { frame: 120, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.2 } },
  { frame: 140, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.5 } },
  { frame: 160, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.8 } },
  
  // Wave 1 - Drones
  { frame: 300, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.3 } },
  { frame: 300, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.7 } },

  // Wave 2 - Wings
  { frame: 600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.1 } },
  { frame: 650, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.9 } },

  // Wave 3 - Mixed
  { frame: 900, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.5 } },
  { frame: 950, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.2 } },
  { frame: 950, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.8 } },

  // Wave 4 - Sniper Elite
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.5 } },
  
  // Boss
  { frame: 1600, type: ScriptEventType.WARNING, payload: { message: "WARNING: TITAN CLASS DETECTED" } },
  { frame: 1800, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_titan' } },
];

export const LEVEL_SCRIPTS: Record<number, LevelScript> = {
    1: LEVEL_1_SCRIPT,
    // Fallback scripts for other levels using basic generation for now or duplicates
    2: LEVEL_1_SCRIPT, 
    3: LEVEL_1_SCRIPT,
    4: LEVEL_1_SCRIPT,
};
