import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_6: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "IRON WALL" } },
  
  // Phase 1: Armor
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.2 } },
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.5 } },
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.8 } },
  
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.3 } },
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.7 } },

  // Phase 2: Firepower
  { frame: 800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.2 } },
  { frame: 820, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.5 } },
  { frame: 840, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.8 } },
  
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.4 } },
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.6 } },
  
  // Phase 3: Siege
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.5 } },
  
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.1 } },
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.9 } },
  
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_pulsar', xRatio: 0.3 } },
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_pulsar', xRatio: 0.7 } },

  { frame: 3200, type: ScriptEventType.WARNING, payload: { message: "CONSTRUCT ALPHA" } },
  { frame: 3400, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_construct' } },
];
