import { LevelScript, ScriptEventType } from '../types';

export const LEVEL_1: LevelScript = [
  { frame: 60, type: ScriptEventType.WARNING, payload: { message: "SECTOR ALPHA: PATROL" } },
  
  // Phase 1: Light Skirmish (0-1000)
  { frame: 120, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.2 } },
  { frame: 180, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.5 } },
  { frame: 240, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.8 } },
  
  { frame: 400, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.3 } },
  { frame: 420, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_drone', xRatio: 0.7 } },
  
  { frame: 600, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_mine_layer', xRatio: 0.5 } },
  
  { frame: 800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.1 } },
  { frame: 820, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_wing', xRatio: 0.9 } },

  // Phase 2: Escalation (1000-2000)
  { frame: 1100, type: ScriptEventType.WARNING, payload: { message: "HOSTILE SQUADRON" } },
  
  { frame: 1200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_tank', xRatio: 0.5 } },
  { frame: 1250, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.2 } },
  { frame: 1250, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_scout', xRatio: 0.8 } },

  { frame: 1500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.4 } },
  { frame: 1520, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_laser_jet', xRatio: 0.6 } },

  { frame: 1800, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_carrier', xRatio: 0.5 } },

  // Phase 3: Pre-Boss Wave (2000-2800)
  { frame: 2200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.2 } },
  { frame: 2200, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sniper', xRatio: 0.8 } },
  
  { frame: 2500, type: ScriptEventType.SPAWN, payload: { enemyId: 'enemy_sprayer', xRatio: 0.5 } },

  // Boss
  { frame: 3000, type: ScriptEventType.WARNING, payload: { message: "WARNING: TITAN APPROACHING" } },
  { frame: 3200, type: ScriptEventType.BOSS_START, payload: { enemyId: 'boss_titan' } },
];
