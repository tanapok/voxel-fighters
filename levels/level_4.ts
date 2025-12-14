import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_4: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "CORE DEFENSE" } },
  
  // Phase 1: Speed
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.1 } },
  { frame: 110, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.2 } },
  { frame: 120, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.3 } },
  { frame: 130, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.7 } },
  { frame: 140, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.8 } },
  { frame: 150, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.9 } },
  
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_orbiter', xRatio: 0.5 } },
  
  // Phase 2: Kamikaze
  { frame: 700, type: ScriptEventType.WARNING, payload: { message: "IMPACT IMMINENT" } },
  { frame: 800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.2 } },
  { frame: 820, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.5 } },
  { frame: 840, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.8 } },
  
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_ghost', xRatio: 0.5 } },
  
  // Phase 3: Chaos
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.1 } },
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.9 } },
  
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.3 } },
  { frame: 2000, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.7 } },
  
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.2 } },
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.5 } },
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.8 } },

  { frame: 3200, type: ScriptEventType.WARNING, payload: { message: "WARNING: TITAN MK-IV" } },
  { frame: 3400, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_titan' } },
];
