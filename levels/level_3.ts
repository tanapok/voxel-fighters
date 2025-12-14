import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_3: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "SECTOR GAMMA: SIEGE" } },
  
  // Phase 1: Heavy Armor
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.2 } },
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.8 } },
  
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.4 } },
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.6 } },
  
  { frame: 700, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.5 } },
  
  // Phase 2: Snipers
  { frame: 1000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.1 } },
  { frame: 1050, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.9 } },
  { frame: 1100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.5 } },
  
  { frame: 1500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.2 } },
  { frame: 1520, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.4 } },
  { frame: 1540, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.6 } },
  { frame: 1560, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.8 } },

  // Phase 3: Suppression
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.3 } },
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.7 } },
  
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.5 } },

  { frame: 3500, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_titan' } },
];
