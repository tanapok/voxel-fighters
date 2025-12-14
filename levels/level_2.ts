import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_2: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "SECTOR BETA: ORBIT" } },
  
  // Phase 1: Orbiters
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_orbiter', xRatio: 0.3 } },
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_orbiter', xRatio: 0.7 } },
  
  { frame: 300, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.5 } },
  
  { frame: 500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_pulsar', xRatio: 0.2 } },
  { frame: 520, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_pulsar', xRatio: 0.8 } },
  
  // Phase 2: Mixed
  { frame: 900, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.3 } },
  { frame: 900, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.7 } },
  
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.1 } },
  { frame: 1220, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.5 } },
  { frame: 1240, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.9 } },

  { frame: 1500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.2 } },
  { frame: 1500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.4 } },
  { frame: 1500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.6 } },
  { frame: 1500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.8 } },

  // Phase 3: Elite
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.2 } },
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.8 } },
  
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.5 } },

  // Boss
  { frame: 3200, type: ScriptEventType.WARNING, payload: { message: "WARNING: TITAN MK-II" } },
  { frame: 3400, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_titan' } },
];
