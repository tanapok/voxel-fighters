import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_8: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "EVENT HORIZON" } },
  
  // Phase 1: Elites
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_pulsar', xRatio: 0.2 } },
  { frame: 100, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_pulsar', xRatio: 0.8 } },
  
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_heavy', xRatio: 0.5 } },
  
  { frame: 700, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_ghost', xRatio: 0.1 } },
  { frame: 720, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_ghost', xRatio: 0.3 } },
  { frame: 740, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_ghost', xRatio: 0.9 } },

  // Phase 2: Tech Wave
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.2 } },
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.5 } },
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_barrier', xRatio: 0.8 } },
  
  { frame: 1600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.4 } },
  { frame: 1620, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.6 } },

  // Phase 3: The Gauntlet
  { frame: 2200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.1 } },
  { frame: 2300, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.9 } },
  
  { frame: 2800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.5 } },
  { frame: 2850, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.2 } },
  { frame: 2850, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.8 } },

  { frame: 3500, type: ScriptEventType.WARNING, payload: { message: "OMEGA SIGNAL" } },
  { frame: 3800, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_omega' } },
];
