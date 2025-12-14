import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_7: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "THE HIVE" } },
  
  // Phase 1: The Swarm
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.1 } },
  { frame: 110, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.2 } },
  { frame: 120, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.3 } },
  { frame: 130, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.4 } },
  
  { frame: 300, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.6 } },
  { frame: 310, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.7 } },
  { frame: 320, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.8 } },
  { frame: 330, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.9 } },

  // Phase 2: Production
  { frame: 700, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.2 } },
  { frame: 800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.8 } },
  
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.5 } },
  
  // Phase 3: Aggression
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.1 } },
  { frame: 1620, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.3 } },
  { frame: 1640, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.5 } },
  { frame: 1660, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.7 } },
  { frame: 1680, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_kamikaze', xRatio: 0.9 } },
  
  { frame: 2200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.2 } },
  { frame: 2200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.8 } },
  
  { frame: 2800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.5 } },

  { frame: 3400, type: ScriptEventType.WARNING, payload: { message: "QUEEN DETECTED" } },
  { frame: 3600, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_swarm_queen' } },
];
