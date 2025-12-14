import React, { useState, useEffect } from 'react';
import { GameState, PlayerState, GameResult, VoxelState, LevelConfig } from './types';
import { SHIP_FRAMES, AMMO_TYPES, VOXEL_STATS, UPGRADE_COST_BASE, MAX_UPGRADE_LEVEL, STARTER_FRAME_ID, GAME_LEVELS } from './constants';
import { GameCanvas } from './components/GameCanvas';
import { AudioEngine } from './audio';

// Initial State helper
const getInitialState = (): PlayerState => {
  const defaultFrame = SHIP_FRAMES[0];
  const defaultAmmo = AMMO_TYPES[0];
  
  // Convert default design to state grid
  const initialState = defaultFrame.design.map(row => 
    row.map(color => color === 0 ? null : { color, hp: VOXEL_STATS[color].hp })
  );

  return {
    coins: 0,
    ownedFrames: [defaultFrame.id],
    ownedAmmo: [defaultAmmo.id],
    equippedFrameId: defaultFrame.id,
    equippedAmmoId: defaultAmmo.id,
    maxFireRate: 1,
    maxBulletCount: 1,
    selectedFireRate: 1,
    selectedBulletCount: 1,
    frameStates: {
        [defaultFrame.id]: initialState
    },
    highestUnlockedLevel: 1,
    claimedLevelRewards: []
  };
};

const VoxelPreview: React.FC<{ 
    grid: (number | VoxelState | null)[][]; 
    scale?: number 
}> = ({ grid, scale = 4 }) => {
    return (
        <div className="flex flex-col items-center">
            {grid.map((row, y) => (
                <div key={y} className="flex">
                    {row.map((cell, x) => {
                        let colorHex = 'transparent';
                        let opacity = 1;
                        
                        if (cell) {
                             if (typeof cell === 'number') {
                                 // Perfect state (design grid)
                                 if (cell !== 0) colorHex = VOXEL_STATS[cell].color;
                             } else {
                                 // Game state
                                 colorHex = VOXEL_STATS[cell.color].color;
                                 const maxHp = VOXEL_STATS[cell.color].hp;
                                 // Dim if damaged
                                 if (cell.hp < maxHp) opacity = 0.5 + (0.5 * cell.hp / maxHp);
                             }
                        }

                        return (
                            <div 
                                key={x} 
                                style={{ 
                                    width: scale, 
                                    height: scale, 
                                    backgroundColor: colorHex,
                                    opacity
                                }} 
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    );
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [player, setPlayer] = useState<PlayerState>(getInitialState());
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<LevelConfig>(GAME_LEVELS[0]);
  
  // Responsive Scale State
  const [menuShipScale, setMenuShipScale] = useState(window.innerWidth >= 768 ? 24 : 16);

  useEffect(() => {
    const handleResize = () => {
        setMenuShipScale(window.innerWidth >= 768 ? 24 : 16);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Audio Logic
  useEffect(() => {
    const interactHandler = () => {
        AudioEngine.init();
        window.removeEventListener('click', interactHandler);
        window.removeEventListener('keydown', interactHandler);
    };
    window.addEventListener('click', interactHandler);
    window.addEventListener('keydown', interactHandler);
    return () => {
        window.removeEventListener('click', interactHandler);
        window.removeEventListener('keydown', interactHandler);
    };
  }, []);

  useEffect(() => {
      if (gameState === GameState.MENU || gameState === GameState.HANGAR || gameState === GameState.LEVEL_SELECT || gameState === GameState.RESULT) {
          AudioEngine.playBGM('MENU');
      } else if (gameState === GameState.GAME) {
          AudioEngine.playBGM('BATTLE');
      }
      // Note: Boss music switching is handled inside GameCanvas based on events
  }, [gameState]);
  
  // Cheat Code State
  const [cheatClicks, setCheatClicks] = useState(0);

  const getShipStatus = (frameId: string) => {
      const state = player.frameStates[frameId];
      if (!state) return { isOwned: false, isDamaged: false, isDestroyed: false, hpPercent: 100, repairCost: 0 };
      
      const frame = SHIP_FRAMES.find(f => f.id === frameId)!;
      let totalMaxHp = 0;
      let currentHp = 0;
      let cost = 0;
      let coreIntact = false;

      frame.design.forEach((row, y) => {
          row.forEach((col, x) => {
             if (col !== 0) {
                 const max = VOXEL_STATS[col].hp;
                 totalMaxHp += max;
                 const cell = state[y] && state[y][x];
                 if (cell) {
                     currentHp += cell.hp;
                     cost += (max - cell.hp);
                     if (cell.color === 6) coreIntact = true; // 6 is CORE
                 } else {
                     cost += max; // Destroyed
                 }
             }
          });
      });

      // Special Case: Starter ship is free to repair
      if (frameId === STARTER_FRAME_ID) cost = 0;

      return { 
          isOwned: true, 
          isDamaged: cost > 0, 
          isDestroyed: !coreIntact, 
          hpPercent: Math.floor((currentHp / totalMaxHp) * 100),
          repairCost: cost
      };
  };

  const repairShip = (frameId: string) => {
      AudioEngine.playSfx('UI_CLICK');
      const { repairCost } = getShipStatus(frameId);
      if (player.coins >= repairCost) {
          const frame = SHIP_FRAMES.find(f => f.id === frameId)!;
          const fullState = frame.design.map(row => 
            row.map(color => color === 0 ? null : { color, hp: VOXEL_STATS[color].hp })
          );
          setPlayer(p => ({
              ...p,
              coins: p.coins - repairCost,
              frameStates: {
                  ...p.frameStates,
                  [frameId]: fullState
              }
          }));
      }
  };

  const equipFrame = (frameId: string) => {
      AudioEngine.playSfx('UI_CLICK');
      // Ensure we have state initialized if somehow missing (rare)
      if (!player.frameStates[frameId]) {
          repairShip(frameId); // Initialize state via repair logic essentially
      }
      setPlayer(p => ({ ...p, equippedFrameId: frameId }));
  };

  const handleGameOver = (result: GameResult, remainingState: (VoxelState | null)[][]) => {
      setLastResult(result);
      
      let newCoins = player.coins + result.coinsEarned;
      let newUnlockedLevel = player.highestUnlockedLevel;
      let newClaimedRewards = [...player.claimedLevelRewards];

      // Progression Logic
      if (result.won) {
          // Unlock next level if currently playing the highest unlocked level
          if (selectedLevel.id === player.highestUnlockedLevel && player.highestUnlockedLevel < GAME_LEVELS.length) {
              newUnlockedLevel = player.highestUnlockedLevel + 1;
          }

          // First Clear Reward
          if (!player.claimedLevelRewards.includes(selectedLevel.id)) {
              newCoins += selectedLevel.firstClearReward;
              newClaimedRewards.push(selectedLevel.id);
              // Hackily inject the bonus into the result for display purposes
              result.firstClearBonus = selectedLevel.firstClearReward;
          }
      }

      setPlayer(p => ({
          ...p,
          coins: newCoins,
          highestUnlockedLevel: newUnlockedLevel,
          claimedLevelRewards: newClaimedRewards,
          frameStates: {
              ...p.frameStates,
              [p.equippedFrameId]: remainingState
          }
      }));
      setGameState(GameState.RESULT);
  };

  // --- Screens ---

  const renderMenu = () => {
      const currentShip = getShipStatus(player.equippedFrameId);
      const shipState = player.frameStates[player.equippedFrameId];
      
      return (
        <div className="flex flex-col h-full w-full max-w-5xl mx-auto p-4 animate-fade-in relative">
            {/* TOP: Title - Moved down significantly */}
            <div className="flex-none pt-16 text-center">
                 <h1 className="text-4xl md:text-6xl text-blue-400 tracking-tighter mb-4" style={{ textShadow: '4px 4px #000' }}>VOXEL FIGHTERS</h1>
            </div>
            
            {/* CENTER: Grouping Content to control exact spacing and vertical rhythm */}
            <div className="flex-1 flex flex-col items-center justify-center pt-12">
                 {/* Massive Ship Preview - Responsive Scale */}
                 <div className="mb-8 transform transition-transform hover:scale-105 duration-500">
                     <VoxelPreview grid={shipState} scale={menuShipScale} />
                 </div>

                 {/* Status Info */}
                 <div className="text-center space-y-2 mb-8">
                     <div className="text-zinc-500 text-[10px] tracking-[0.2em] uppercase">Current Ship Status</div>
                     <div className={`text-lg ${currentShip.isDestroyed ? 'text-red-500 animate-pulse' : currentShip.isDamaged ? 'text-yellow-500' : 'text-green-500'}`}>
                         {currentShip.isDestroyed ? 'CRITICAL FAILURE' : currentShip.isDamaged ? `INTEGRITY ${currentShip.hpPercent}%` : 'SYSTEMS OPTIMAL'}
                     </div>
                 </div>
                 
                 {/* Buttons */}
                 <div className="flex flex-col gap-4 w-full max-w-lg mb-8">
                    <MenuOption 
                        label={currentShip.isDestroyed ? "CANNOT LAUNCH" : "MISSION SELECT"} 
                        onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.LEVEL_SELECT); }} 
                        disabled={currentShip.isDestroyed}
                    />
                    <MenuOption label="HANGAR" onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.HANGAR); }} />
                    <MenuOption label="HELP" onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.HELP); }} />
                 </div>

                 {/* Coins - Same size as Status, Equal spacing from buttons */}
                 <div className="text-yellow-400 text-lg font-bold tracking-widest">
                     COINS: {player.coins}
                 </div>
            </div>
        </div>
      );
  };

  const renderLevelSelect = () => {
      return (
          <div className="w-full max-w-2xl px-4 flex flex-col h-full py-8">
              <h2 className="text-3xl text-blue-400 text-center mb-8">SELECT MISSION</h2>
              <div className="flex-1 overflow-y-auto space-y-4">
                  {GAME_LEVELS.map(level => {
                      const isLocked = level.id > player.highestUnlockedLevel;
                      const isClaimed = player.claimedLevelRewards.includes(level.id);

                      return (
                          <div 
                            key={level.id}
                            onClick={() => {
                                if (!isLocked) {
                                    AudioEngine.playSfx('UI_CLICK');
                                    setSelectedLevel(level);
                                    setGameState(GameState.GAME);
                                }
                            }}
                            className={`
                                relative p-6 border-2 transition-all
                                ${isLocked 
                                    ? 'border-zinc-800 bg-zinc-900/50 opacity-50 cursor-not-allowed' 
                                    : 'border-zinc-600 bg-zinc-900 hover:border-blue-500 hover:bg-zinc-800 cursor-pointer active:scale-95'
                                }
                            `}
                          >
                              <div className="flex justify-between items-center mb-2">
                                  <h3 className={`text-lg ${isLocked ? 'text-zinc-600' : 'text-white'}`}>
                                      LVL {level.id}: {level.name}
                                  </h3>
                                  {isLocked && <span className="text-xs text-red-500">LOCKED</span>}
                              </div>
                              
                              <p className="text-xs text-zinc-400 mb-4">{level.description}</p>
                              
                              <div className="flex justify-between items-end text-xs">
                                  <div className="text-zinc-500">
                                      DIFFICULTY: <span className="text-red-400">{(level.difficultyMult * 100).toFixed(0)}%</span>
                                  </div>
                                  <div>
                                      {isClaimed ? (
                                          <span className="text-green-500">REWARD CLAIMED</span>
                                      ) : (
                                          <span className="text-yellow-400">FIRST CLEAR: {level.firstClearReward}C</span>
                                      )}
                                  </div>
                              </div>
                          </div>
                      );
                  })}
              </div>
              <div className="mt-8 text-center">
                  <button 
                      onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.MENU); }} 
                      className="px-6 py-2 border-2 border-white text-white hover:bg-white hover:text-black transition-colors"
                  >
                      BACK
                  </button>
              </div>
          </div>
      );
  };

  const renderHangar = () => {
      const getUpgradeCost = (lvl: number) => lvl * UPGRADE_COST_BASE;

      const handleCheatClick = () => {
          AudioEngine.playSfx('UI_CLICK');
          const next = cheatClicks + 1;
          if (next >= 10) {
              setPlayer(p => ({ ...p, coins: p.coins + 5000 }));
              setCheatClicks(0);
          } else {
              setCheatClicks(next);
          }
      };

      return (
          <div className="w-full h-full bg-zinc-900 text-white flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex-none flex justify-between items-center p-4 border-b border-zinc-700 bg-black z-10">
                  <h2 className="text-xl text-blue-400">HANGAR</h2>
                  <div className="text-right">
                      <p className="text-xs text-zinc-400">COINS</p>
                      <p 
                        className="text-xl text-yellow-400 cursor-pointer select-none active:scale-95 transition-transform"
                        onClick={handleCheatClick}
                      >
                          {player.coins}
                      </p>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-8 scrollbar-thin">
                  
                  {/* SHIP SELECTION CAROUSEL */}
                  <section>
                      <h3 className="text-sm text-zinc-400 mb-2 uppercase tracking-widest">Airframes</h3>
                      <div className="flex overflow-x-auto space-x-4 pb-4 snap-x">
                          {SHIP_FRAMES.map(frame => {
                              const owned = player.ownedFrames.includes(frame.id);
                              const equipped = player.equippedFrameId === frame.id;
                              const status = getShipStatus(frame.id);
                              const displayGrid = owned ? player.frameStates[frame.id] : frame.design;
                              const needsRepair = status.isDamaged || status.isDestroyed;

                              return (
                                  <div key={frame.id} className={`snap-center flex-shrink-0 w-64 bg-zinc-800 border-2 ${equipped ? 'border-blue-500' : 'border-zinc-700'} p-4 flex flex-col justify-between relative`}>
                                      {equipped && <div className="absolute top-0 right-0 bg-blue-500 text-black text-xs px-2 py-1">EQUIPPED</div>}
                                      
                                      <div className="text-center mb-4">
                                          <h4 className="text-blue-200 text-sm">{frame.name}</h4>
                                          <div className="flex justify-center items-center space-x-2 my-1">
                                             <span className="text-[10px] text-zinc-500">SPD: {frame.speed}</span>
                                          </div>
                                          <p className="text-xs text-zinc-500 h-8 overflow-hidden">{frame.description}</p>
                                      </div>

                                      <div className="h-32 flex items-center justify-center bg-black/50 rounded mb-4 border border-zinc-700">
                                           {/* Visual Preview */}
                                           <VoxelPreview grid={displayGrid} scale={6} />
                                      </div>

                                      <div className="space-y-2">
                                          {owned ? (
                                              <>
                                                 <div className="flex justify-between text-xs">
                                                     <span>Integrity</span>
                                                     <span className={status.hpPercent < 50 ? 'text-red-400' : 'text-green-400'}>{status.hpPercent}%</span>
                                                 </div>
                                                 {needsRepair && (
                                                     <button 
                                                        onClick={() => repairShip(frame.id)}
                                                        disabled={player.coins < status.repairCost}
                                                        className="w-full py-2 bg-yellow-900/30 text-yellow-500 border border-yellow-700 text-xs hover:bg-yellow-900/50 disabled:opacity-50"
                                                     >
                                                         {status.isDestroyed ? 'REBUILD' : 'REPAIR'} {status.repairCost > 0 ? `(-${status.repairCost}C)` : 'FREE'}
                                                     </button>
                                                 )}
                                                 {!equipped && !status.isDestroyed && (
                                                     <button 
                                                        onClick={() => equipFrame(frame.id)}
                                                        className="w-full py-2 bg-blue-900/30 text-blue-400 border border-blue-700 text-xs hover:bg-blue-900/50"
                                                     >
                                                         EQUIP
                                                     </button>
                                                 )}
                                                 {status.isDestroyed && !needsRepair && (
                                                     // This case theoretically shouldn't happen with the new logic, but kept for safety
                                                     <div className="text-center text-xs text-red-500 py-2 border border-red-900 bg-red-900/10">DESTROYED</div>
                                                 )}
                                              </>
                                          ) : (
                                              <button 
                                                  onClick={() => {
                                                      if (player.coins >= frame.cost) {
                                                          AudioEngine.playSfx('UI_CLICK');
                                                          const initState = frame.design.map(row => row.map(c => c===0?null:{color:c, hp:VOXEL_STATS[c].hp}));
                                                          setPlayer(p => ({
                                                              ...p,
                                                              coins: p.coins - frame.cost,
                                                              ownedFrames: [...p.ownedFrames, frame.id],
                                                              frameStates: { ...p.frameStates, [frame.id]: initState }
                                                          }));
                                                      }
                                                  }}
                                                  disabled={player.coins < frame.cost}
                                                  className="w-full py-2 bg-green-900/30 text-green-400 border border-green-700 text-xs hover:bg-green-900/50 disabled:opacity-50"
                                              >
                                                  BUY {frame.cost}C
                                              </button>
                                          )}
                                      </div>
                                  </div>
                              );
                          })}
                      </div>
                  </section>

                  {/* AMMO CAROUSEL */}
                  <section>
                      <h3 className="text-sm text-zinc-400 mb-2 uppercase tracking-widest">Ordnance</h3>
                      <div className="flex overflow-x-auto space-x-4 pb-4 snap-x">
                          {AMMO_TYPES.map(ammo => {
                              const owned = player.ownedAmmo.includes(ammo.id);
                              const equipped = player.equippedAmmoId === ammo.id;
                              return (
                                <div key={ammo.id} className={`snap-center flex-shrink-0 w-52 bg-zinc-800 border-2 ${equipped ? 'border-red-500' : 'border-zinc-700'} p-4 flex flex-col justify-between relative`}>
                                     {equipped && <div className="absolute top-0 right-0 bg-red-500 text-black text-[10px] px-2 py-1">LOADED</div>}
                                     <div className="text-center mb-2">
                                          <h4 className="text-red-200 text-xs">{ammo.name}</h4>
                                     </div>
                                     <div className="h-20 flex items-center justify-center bg-black/50 rounded mb-2 border border-zinc-700">
                                          <VoxelPreview grid={ammo.design} scale={4} />
                                     </div>
                                     {owned ? (
                                         <button 
                                             onClick={() => { AudioEngine.playSfx('UI_CLICK'); setPlayer(p => ({ ...p, equippedAmmoId: ammo.id })) }}
                                             disabled={equipped}
                                             className={`w-full py-1 text-xs border ${equipped ? 'border-zinc-600 text-zinc-600' : 'border-red-500 text-red-500 hover:bg-red-900/20'}`}
                                         >
                                             {equipped ? 'READY' : 'SELECT'}
                                         </button>
                                     ) : (
                                         <button 
                                             onClick={() => {
                                                 if(player.coins >= ammo.cost) {
                                                     AudioEngine.playSfx('UI_CLICK');
                                                     setPlayer(p => ({...p, coins: p.coins - ammo.cost, ownedAmmo: [...p.ownedAmmo, ammo.id]}));
                                                 }
                                             }}
                                             disabled={player.coins < ammo.cost}
                                             className="w-full py-1 text-xs border border-green-500 text-green-500 hover:bg-green-900/20 disabled:opacity-50"
                                         >
                                             {ammo.cost}C
                                         </button>
                                     )}
                                </div>
                              );
                          })}
                      </div>
                  </section>

                  {/* STATS CONTROL */}
                  <section>
                       <h3 className="text-sm text-zinc-400 mb-2 uppercase tracking-widest">Systems Configuration</h3>
                       <div className="flex overflow-x-auto space-x-4 pb-4 snap-x">
                           {/* Fire Rate */}
                           <div className="snap-center flex-shrink-0 w-72 bg-zinc-800 p-4 border-2 border-zinc-700">
                               <div className="flex justify-between items-end mb-4">
                                   <span className="text-xs text-white">FIRE RATE</span>
                                   <span className="text-xs text-blue-400">LVL {player.selectedFireRate} / {player.maxFireRate}</span>
                               </div>
                               <div className="flex items-center space-x-2 mb-4">
                                   <button 
                                       onClick={() => { AudioEngine.playSfx('UI_CLICK'); setPlayer(p => ({...p, selectedFireRate: Math.max(1, p.selectedFireRate - 1)}))}}
                                       className="w-8 h-8 bg-zinc-700 text-white flex items-center justify-center hover:bg-zinc-600 border border-zinc-600"
                                   >-</button>
                                   <div className="flex-1 h-3 bg-black rounded-full overflow-hidden border border-zinc-700">
                                       <div className="h-full bg-blue-500 transition-all" style={{ width: `${(player.selectedFireRate / MAX_UPGRADE_LEVEL) * 100}%` }}></div>
                                   </div>
                                   <button 
                                       onClick={() => { AudioEngine.playSfx('UI_CLICK'); setPlayer(p => ({...p, selectedFireRate: Math.min(p.maxFireRate, p.selectedFireRate + 1)}))}}
                                       className="w-8 h-8 bg-zinc-700 text-white flex items-center justify-center hover:bg-zinc-600 border border-zinc-600"
                                   >+</button>
                               </div>
                               {player.maxFireRate < MAX_UPGRADE_LEVEL ? (
                                   <button 
                                       onClick={() => {
                                           const cost = getUpgradeCost(player.maxFireRate);
                                           if (player.coins >= cost) {
                                               AudioEngine.playSfx('UI_CLICK');
                                               setPlayer(p => ({
                                                   ...p, 
                                                   coins: p.coins - cost, 
                                                   maxFireRate: p.maxFireRate + 1,
                                                   selectedFireRate: p.maxFireRate + 1 // Auto select new max
                                                }));
                                           }
                                       }}
                                       disabled={player.coins < getUpgradeCost(player.maxFireRate)}
                                       className="w-full text-xs py-2 border border-yellow-600 text-yellow-500 hover:bg-yellow-900/20 disabled:opacity-50"
                                   >
                                       UNLOCK NEXT LEVEL ({getUpgradeCost(player.maxFireRate)}C)
                                   </button>
                               ) : (
                                   <div className="w-full text-xs py-2 border border-zinc-600 text-zinc-500 text-center">MAX LEVEL REACHED</div>
                               )}
                           </div>

                           {/* Bullet Count */}
                           <div className="snap-center flex-shrink-0 w-72 bg-zinc-800 p-4 border-2 border-zinc-700">
                               <div className="flex justify-between items-end mb-4">
                                   <span className="text-xs text-white">PROJECTILES</span>
                                   <span className="text-xs text-red-400">LVL {player.selectedBulletCount} / {player.maxBulletCount}</span>
                               </div>
                               <div className="flex items-center space-x-2 mb-4">
                                   <button 
                                       onClick={() => { AudioEngine.playSfx('UI_CLICK'); setPlayer(p => ({...p, selectedBulletCount: Math.max(1, p.selectedBulletCount - 1)}))}}
                                       className="w-8 h-8 bg-zinc-700 text-white flex items-center justify-center hover:bg-zinc-600 border border-zinc-600"
                                   >-</button>
                                   <div className="flex-1 h-3 bg-black rounded-full overflow-hidden border border-zinc-700">
                                       <div className="h-full bg-red-500 transition-all" style={{ width: `${(player.selectedBulletCount / MAX_UPGRADE_LEVEL) * 100}%` }}></div>
                                   </div>
                                   <button 
                                       onClick={() => { AudioEngine.playSfx('UI_CLICK'); setPlayer(p => ({...p, selectedBulletCount: Math.min(p.maxBulletCount, p.selectedBulletCount + 1)}))}}
                                       className="w-8 h-8 bg-zinc-700 text-white flex items-center justify-center hover:bg-zinc-600 border border-zinc-600"
                                   >+</button>
                               </div>
                               {player.maxBulletCount < MAX_UPGRADE_LEVEL ? (
                                   <button 
                                       onClick={() => {
                                           const cost = getUpgradeCost(player.maxBulletCount);
                                           if (player.coins >= cost) {
                                               AudioEngine.playSfx('UI_CLICK');
                                               setPlayer(p => ({
                                                   ...p, 
                                                   coins: p.coins - cost, 
                                                   maxBulletCount: p.maxBulletCount + 1,
                                                   selectedBulletCount: p.maxBulletCount + 1
                                                }));
                                           }
                                       }}
                                       disabled={player.coins < getUpgradeCost(player.maxBulletCount)}
                                       className="w-full text-xs py-2 border border-yellow-600 text-yellow-500 hover:bg-yellow-900/20 disabled:opacity-50"
                                   >
                                       UNLOCK NEXT LEVEL ({getUpgradeCost(player.maxBulletCount)}C)
                                   </button>
                               ) : (
                                   <div className="w-full text-xs py-2 border border-zinc-600 text-zinc-500 text-center">MAX LEVEL REACHED</div>
                               )}
                           </div>
                       </div>
                  </section>
              </div>
              
              <div className="p-4 border-t border-zinc-700 text-center bg-black flex-none z-10">
                  <button onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.MENU); }} className="text-zinc-500 hover:text-white transition-colors text-sm">BACK TO MENU</button>
              </div>
          </div>
      );
  };

  const renderHelp = () => (
      <div className="max-w-md text-center space-y-6">
          <h2 className="text-3xl text-yellow-400">MISSION BRIEFING</h2>
          <p className="text-sm leading-6 text-zinc-300">
              Enemy forces are approaching. Pilot your Voxel Jet using <span className="text-white">ARROW KEYS</span> or <span className="text-white">TOUCH</span>.
              Fire your weapon with <span className="text-white">SPACE</span> or enable <span className="text-white">AUTO FIRE</span>.
          </p>
          <p className="text-sm leading-6 text-zinc-300">
              Upgrade your <span className="text-blue-400">WEAPON SYSTEMS</span> in the Hangar. 
              Increase Fire Rate and Projectile Count to overwhelm the enemy.
          </p>
          <p className="text-sm leading-6 text-zinc-300">
              Damage persists. Repair your ship using Coins earned in combat.
              Repair cost depends on the value of the voxels destroyed.
          </p>
          <button onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.MENU); }} className="mt-8 px-6 py-2 border-2 border-white text-white hover:bg-white hover:text-black transition-colors">
              BACK TO HOME
          </button>
      </div>
  );

  const renderResult = () => {
      if (!lastResult) return null;
      return (
          <div className="text-center space-y-6 animate-fade-in">
              <h2 className={`text-4xl ${lastResult.won ? 'text-green-400' : 'text-red-500'}`}>
                  {lastResult.won ? 'MISSION ACCOMPLISHED' : 'MISSION FAILED'}
              </h2>
              <div className="bg-zinc-800 p-6 border-2 border-zinc-600 w-80 mx-auto">
                  <p className="mb-2 flex justify-between">
                      <span>MISSION PAY:</span> 
                      <span className="text-yellow-400">{lastResult.coinsEarned - (lastResult.firstClearBonus || 0)}</span>
                  </p>
                  {lastResult.firstClearBonus ? (
                       <p className="mb-2 flex justify-between text-yellow-200">
                           <span>FIRST CLEAR:</span> 
                           <span>+{lastResult.firstClearBonus}</span>
                       </p>
                  ) : null}
                  <div className="border-t border-zinc-600 my-2 pt-2 flex justify-between font-bold">
                       <span>TOTAL EARNED:</span>
                       <span className="text-yellow-400">{lastResult.coinsEarned}</span>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-zinc-700 text-xs text-zinc-400 space-y-1">
                      <p>DAMAGE TAKEN: <span className="text-red-400">{lastResult.damageTakenPercent}%</span></p>
                      <p>BOSS DEFEATED: {lastResult.bossDefeated ? 'YES' : 'NO'}</p>
                  </div>
              </div>
              <MenuOption label="CONTINUE" onClick={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.MENU); }} />
          </div>
      );
  };

  return (
    <div className="w-full h-screen bg-black text-white flex flex-col font-['Press_Start_2P'] relative overflow-hidden">
        <div className="flex-1 flex items-center justify-center z-10 p-4 h-full">
            {gameState === GameState.MENU && renderMenu()}
            {gameState === GameState.LEVEL_SELECT && renderLevelSelect()}
            {gameState === GameState.HELP && renderHelp()}
            {gameState === GameState.RESULT && renderResult()}
            {gameState === GameState.HANGAR && renderHangar()}
            {gameState === GameState.GAME && (
                <GameCanvas 
                    playerState={player} 
                    levelConfig={selectedLevel}
                    onExit={() => { AudioEngine.playSfx('UI_CLICK'); setGameState(GameState.MENU); }}
                    onGameOver={handleGameOver}
                />
            )}
        </div>
        <div className="absolute inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] pointer-events-none"></div>
    </div>
  );
};

const MenuOption: React.FC<{ label: string; onClick: () => void; disabled?: boolean }> = ({ label, onClick, disabled }) => (
    <button 
        onClick={onClick}
        disabled={disabled}
        className={`
            group relative px-8 py-3 w-full text-center transition-all
            ${disabled ? 'opacity-30 cursor-not-allowed' : 'hover:scale-105 cursor-pointer'}
        `}
    >
        <div className={`absolute inset-0 transform -skew-x-12 border-2 ${disabled ? 'border-red-900 bg-zinc-900' : 'border-blue-500 bg-zinc-900 group-hover:bg-blue-500'}`}></div>
        <span className={`relative text-sm ${disabled ? 'text-red-700' : 'text-blue-500 group-hover:text-black'}`}>{label}</span>
    </button>
);

export default App;