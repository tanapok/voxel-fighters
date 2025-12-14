import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_5: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "NEON RAIN" } },
  
  // Phase 1: High Speed
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_ghost', xRatio: 0.1 } },
  { frame: 120, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_ghost', xRatio: 0.9 } },
  { frame: 300, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.5 } },
  
  { frame: 600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.2 } },
  { frame: 620, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.5 } },
  { frame: 640, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.8 } },

  // Phase 2: Area Denial
  { frame: 1000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.1 } },
  { frame: 1050, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.3 } },
  { frame: 1100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.5 } },
  { frame: 1150, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.7 } },
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.9 } },
  
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_orbiter', xRatio: 0.2 } },
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_orbiter', xRatio: 0.8 } },
  
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.4 } },
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.6 } },

  // Phase 3: Heavy Support
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.3 } },
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.7 } },
  { frame: 2550, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.5 } },

  { frame: 3200, type: ScriptEventType.WARNING, payload: { message: "DETECTING CONSTRUCT" } },
  { frame: 3400, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_construct' } },
];
