import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import { useGameStore } from '../gameStore';
import type { Unit } from '../../types/game';
import { GAME_CONFIG } from '../../data/gameConfig';
import { getNeighbors, getHexId } from '../../utils/hexUtils';
import { generateRuinReward, applyRuinReward } from '../../services/explorationRewards';

// Helper to create a unit from type
function createUnitFromType(unitType: string, tileId: string, playerId: string): Unit | null {
    const config = GAME_CONFIG.UNITS[unitType.toUpperCase() as keyof typeof GAME_CONFIG.UNITS];
    if (!config || !('ATTACK' in config)) return null;

    return {
        id: `${unitType}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: unitType as Unit['type'],
        name: unitType.charAt(0).toUpperCase() + unitType.slice(1),
        playerId,
        tileId,
        level: 1,
        experience: 0,
        movesLeft: config.MOVEMENT,
        stats: {
            attack: config.ATTACK,
            defense: config.DEFENSE,
            movement: config.MOVEMENT,
            range: config.RANGE,
            health: config.HEALTH,
            maxHealth: config.HEALTH,
        },
        stance: 'normal',
        isAutoExploring: false,
    };
}


export interface UnitSlice {
    units: Record<string, Unit>;
    selectedUnitId: string | null;
    lastMoveHistory: { unitId: string, prevTileId: string } | null;
    pendingCombat: { attackerId: string; defenderId: string } | null; // For combat confirmation
    isCombatTargeting: boolean;

    addUnit: (unit: Unit) => void;
    selectUnit: (unitId: string | null) => void;
    toggleCombatTargeting: () => void;
    moveUnit: (unitId: string, targetTileId: string) => 'moved' | 'combat_initiated' | 'blocked' | 'no_moves';
    attackUnit: (attackerId: string, defenderId: string) => { result: 'attacker_wins' | 'defender_wins' | 'both_survive'; damage: number; counterDamage: number };
    quickCombat: (attackerId: string, defenderId: string) => void;
    undoLastMove: () => void;
    selectNextUnit: () => void;
    toggleAutoExplore: (unitId: string) => void;
    setStance: (unitId: string, stance: 'normal' | 'aggressive' | 'defensive') => void;
    promoteUnit: (unitId: string, promotionId: string) => void;
    upgradeUnit: (unitId: string) => boolean;
    clearPendingCombat: () => void;
    confirmCombat: (useTactical: boolean) => void;
}

export const createUnitSlice: StateCreator<GameState, [], [], UnitSlice> = (set, get) => ({
    units: {},
    selectedUnitId: null,
    lastMoveHistory: null,
    pendingCombat: null,
    isCombatTargeting: false,

    addUnit: (unit: Unit) => set((state) => ({ units: { ...state.units, [unit.id]: unit } })),
    selectUnit: (unitId) => set({ selectedUnitId: unitId, selectedTileId: null, isCombatTargeting: false }),
    toggleCombatTargeting: () => set((state) => ({ isCombatTargeting: !state.isCombatTargeting })),

    // Enhanced moveUnit with combat detection
    moveUnit: (unitId, targetTileId) => {
        const state = get();
        const unit = state.units[unitId];
        if (!unit) return 'blocked';
        if (unit.movesLeft <= 0) return 'no_moves';

        const currentTile = state.tiles[unit.tileId];
        const targetTile = state.tiles[targetTileId];
        if (!currentTile || !targetTile) return 'blocked';

        // Check if target tile has an enemy unit
        const enemyOnTile = Object.values(state.units).find(u =>
            u.tileId === targetTileId &&
            u.playerId !== unit.playerId &&
            u.playerId !== 'player_1' // Allow attacking non-player units
        );

        // If there's an enemy, initiate combat instead of moving
        if (enemyOnTile) {
            set({ pendingCombat: { attackerId: unitId, defenderId: enemyOnTile.id } });
            return 'combat_initiated';
        }

        // Check for water/mountain (can't pass through)
        if (targetTile.terrain.type === 'water' || targetTile.terrain.type === 'mountain') {
            return 'blocked';
        }

        // Calculate movement cost
        let moveCost = targetTile.terrain.movementCost || 1;
        if (currentTile?.hasRoad && targetTile?.hasRoad) {
            moveCost = 0.5;
        }

        if (unit.movesLeft < moveCost) return 'no_moves';

        // Move the unit
        set((s) => ({
            lastMoveHistory: { unitId, prevTileId: unit.tileId },
            units: {
                ...s.units,
                [unitId]: {
                    ...unit,
                    tileId: targetTileId,
                    movesLeft: Math.max(0, unit.movesLeft - moveCost),
                    isAutoExploring: false
                }
            }
        }));

        // Phase 4: Check for ruins exploration
        if (targetTile.hasRuins && !targetTile.ruinsExplored && unit.playerId === 'player_1') {
            const turn = state.turn || 1;
            const reward = generateRuinReward(unit, turn);

            // Mark ruins as explored
            useGameStore.setState((s) => ({
                tiles: {
                    ...s.tiles,
                    [targetTileId]: {
                        ...s.tiles[targetTileId],
                        ruinsExplored: true,
                    }
                }
            }));

            // Apply rewards
            const actions = applyRuinReward(reward, unit, targetTileId, () => {
                return getNeighbors({ q: targetTile.coordinates.q, r: targetTile.coordinates.r, s: targetTile.coordinates.s })
                    .map(coord => getHexId(coord));
            });

            // Apply gold/science/culture
            if (actions.goldDelta || actions.scienceDelta || actions.cultureDelta) {
                useGameStore.setState((s) => ({
                    resources: {
                        ...s.resources,
                        gold: s.resources.gold + (actions.goldDelta || 0),
                        science: s.resources.science + (actions.scienceDelta || 0),
                    }
                }));
            }

            // Heal unit
            if (actions.healUnit) {
                const updatedUnit = useGameStore.getState().units[actions.healUnit.unitId];
                if (updatedUnit) {
                    const newHealth = Math.min(
                        updatedUnit.stats.maxHealth,
                        updatedUnit.stats.health + actions.healUnit.amount
                    );
                    useGameStore.setState((s) => ({
                        units: {
                            ...s.units,
                            [actions.healUnit!.unitId]: {
                                ...s.units[actions.healUnit!.unitId],
                                stats: {
                                    ...s.units[actions.healUnit!.unitId].stats,
                                    health: newHealth
                                }
                            }
                        }
                    }));
                }
            }

            // Spawn unit
            if (actions.spawnUnit) {
                const newUnit = createUnitFromType(
                    actions.spawnUnit.type,
                    actions.spawnUnit.tileId,
                    actions.spawnUnit.playerId
                );
                if (newUnit) state.addUnit(newUnit);
            }

            // Reveal tiles
            if (actions.revealTiles && actions.revealTiles.length > 0) {
                useGameStore.setState((s) => {
                    const newTiles = { ...s.tiles };
                    actions.revealTiles!.forEach((tid: string) => {
                        if (newTiles[tid]) {
                            newTiles[tid] = { ...newTiles[tid], isExplored: true, isVisible: true };
                        }
                    });
                    return { tiles: newTiles };
                });
            }

            state.addNotification(reward.message);
        }

        // --- FOG OF WAR UPDATE ---
        set((s) => {
            const newTiles = { ...s.tiles };
            const player = unit.playerId;

            // 1. Reset all tiles to hidden (but keep explored status)
            Object.keys(newTiles).forEach(id => {
                newTiles[id] = { ...newTiles[id], isVisible: false };
            });

            // 2. Reveal tiles around all Player Cities
            Object.values(s.cities).forEach(city => {
                if (city.playerId === player) {
                    const cityTile = s.tiles[city.tileId];
                    if (cityTile) {
                        const radius = 3;
                        for (let q = -radius; q <= radius; q++) {
                            const r1 = Math.max(-radius, -q - radius);
                            const r2 = Math.min(radius, -q + radius);
                            for (let r = r1; r <= r2; r++) {
                                const sCoord = -q - r;
                                const coord = {
                                    q: cityTile.coordinates.q + q,
                                    r: cityTile.coordinates.r + r,
                                    s: cityTile.coordinates.s + sCoord
                                };
                                const id = getHexId(coord);
                                if (newTiles[id]) {
                                    newTiles[id] = { ...newTiles[id], isVisible: true, isExplored: true };
                                }
                            }
                        }
                    }
                }
            });

            // 3. Reveal tiles around all Player Units
            // Note: use s.units as it contains the updated unit position from this turn's move (via previous set)
            Object.values(s.units).forEach(u => {
                if (u.playerId === player) {
                    const uTile = s.tiles[u.tileId];
                    if (uTile) {
                        const radius = u.type === 'scout' ? 3 : 2;
                        for (let q = -radius; q <= radius; q++) {
                            const r1 = Math.max(-radius, -q - radius);
                            const r2 = Math.min(radius, -q + radius);
                            for (let r = r1; r <= r2; r++) {
                                const sCoord = -q - r;
                                const coord = {
                                    q: uTile.coordinates.q + q,
                                    r: uTile.coordinates.r + r,
                                    s: uTile.coordinates.s + sCoord
                                };
                                const id = getHexId(coord);
                                if (newTiles[id]) {
                                    newTiles[id] = { ...newTiles[id], isVisible: true, isExplored: true };
                                }
                            }
                        }
                    }
                }
            });

            return { tiles: newTiles };
        });

        return 'moved';
    },

    attackUnit: (attackerId, defenderId) => {
        const state = get();
        const attacker = state.units[attackerId];
        const defender = state.units[defenderId];

        if (!attacker || !defender) {
            return { result: 'both_survive', damage: 0, counterDamage: 0 };
        }

        let attackPower = attacker.stats.attack;
        let attackerDefense = attacker.stats.defense;

        if (attacker.stance === 'aggressive') {
            attackPower = Math.floor(attackPower * 1.2);
            attackerDefense = Math.floor(attackerDefense * 0.8);
        } else if (attacker.stance === 'defensive') {
            attackPower = Math.floor(attackPower * 0.9);
            attackerDefense = Math.ceil(attackerDefense * 1.25);
        }

        let defenderPower = defender.stats.attack;
        let defenderDefense = defender.stats.defense;

        if (defender.stance === 'aggressive') {
            defenderPower = Math.floor(defenderPower * 1.2);
            defenderDefense = Math.floor(defenderDefense * 0.8);
        } else if (defender.stance === 'defensive') {
            defenderPower = Math.floor(defenderPower * 0.9);
            defenderDefense = Math.ceil(defenderDefense * 1.25);
        }

        const defenderTile = state.tiles[defender.tileId];
        const terrainBonus = defenderTile?.terrain.defenseBonus || 0;

        const damage = Math.max(1, attackPower - (defenderDefense + terrainBonus));
        const counterDamage = Math.max(1, defenderPower - attackerDefense);

        const newDefenderHealth = defender.stats.health - damage;
        const newAttackerHealth = attacker.stats.health - counterDamage;

        let result: 'attacker_wins' | 'defender_wins' | 'both_survive' = 'both_survive';

        if (newDefenderHealth <= 0 && newAttackerHealth <= 0) {
            result = 'defender_wins';
        } else if (newDefenderHealth <= 0) {
            result = 'attacker_wins';
        } else if (newAttackerHealth <= 0) {
            result = 'defender_wins';
        }

        return { result, damage, counterDamage };
    },

    quickCombat: (attackerId, defenderId) => {
        const state = get();
        const attacker = state.units[attackerId];
        const defender = state.units[defenderId];
        if (!attacker || !defender) return;

        const combatResult = state.attackUnit(attackerId, defenderId);
        const newUnits = { ...state.units };

        if (combatResult.result === 'attacker_wins') {
            delete newUnits[defenderId];
            newUnits[attackerId] = {
                ...attacker,
                tileId: defender.tileId,
                movesLeft: 0,
                experience: (attacker.experience || 0) + 15,
                stats: { ...attacker.stats, health: attacker.stats.health - combatResult.counterDamage }
            };
            state.addNotification(`⚔️ Victory! Your ${attacker.name} defeated ${defender.name}!`);
        } else if (combatResult.result === 'defender_wins') {
            delete newUnits[attackerId];
            newUnits[defenderId] = {
                ...defender,
                experience: (defender.experience || 0) + 15,
                stats: { ...defender.stats, health: defender.stats.health - combatResult.damage }
            };
            state.addNotification(`💀 Defeat! Your ${attacker.name} was slain by ${defender.name}!`);
        } else {
            newUnits[attackerId] = {
                ...attacker,
                movesLeft: 0,
                stats: { ...attacker.stats, health: attacker.stats.health - combatResult.counterDamage }
            };
            newUnits[defenderId] = {
                ...defender,
                stats: { ...defender.stats, health: defender.stats.health - combatResult.damage }
            };
            state.addNotification(`⚔️ Combat! ${attacker.name} dealt ${combatResult.damage} dmg, took ${combatResult.counterDamage} in return.`);
        }

        set({
            units: newUnits,
            pendingCombat: null,
            selectedUnitId: combatResult.result === 'attacker_wins' ? attackerId : null,
        });
    },

    clearPendingCombat: () => set({ pendingCombat: null }),

    confirmCombat: (useTactical) => {
        const state = get();
        if (!state.pendingCombat) return;
        const { attackerId, defenderId } = state.pendingCombat;
        if (useTactical) {
            state.startCombat(attackerId, defenderId);
            set({ pendingCombat: null });
        } else {
            state.quickCombat(attackerId, defenderId);
        }
    },

    undoLastMove: () => set((state) => {
        if (!state.lastMoveHistory) return {};
        const { unitId, prevTileId } = state.lastMoveHistory;
        const unit = state.units[unitId];
        if (!unit) return {};
        return {
            lastMoveHistory: null,
            units: {
                ...state.units,
                [unitId]: {
                    ...unit,
                    tileId: prevTileId,
                    movesLeft: unit.movesLeft + 1
                }
            }
        };
    }),

    selectNextUnit: () => set((state) => {
        const unitList = Object.values(state.units).filter(u => u.movesLeft > 0);
        if (unitList.length === 0) return {};
        const currentIndex = unitList.findIndex(u => u.id === state.selectedUnitId);
        const nextIndex = (currentIndex + 1) % unitList.length;
        return { selectedUnitId: unitList[nextIndex].id };
    }),

    toggleAutoExplore: (unitId) => set((state) => {
        const unit = state.units[unitId];
        if (!unit) return {}; // Return empty object = no update
        return {
            units: {
                ...state.units,
                [unitId]: {
                    ...unit,
                    isAutoExploring: !unit.isAutoExploring
                }
            }
        };
    }),

    setStance: (unitId, stance) => set((state) => ({
        units: {
            ...state.units,
            [unitId]: { ...state.units[unitId], stance }
        }
    })),

    promoteUnit: (unitId, promotionId) => set((state) => {
        const unit = state.units[unitId];
        if (!unit) return {};
        const promotion = GAME_CONFIG.PROMOTIONS.find(p => p.id === promotionId);
        if (!promotion) return {};

        const newStats = { ...unit.stats };
        const effect = promotion.effect as any;
        if (effect.attack) newStats.attack += effect.attack;
        if (effect.defense) newStats.defense += effect.defense;
        if (effect.movement) newStats.movement += effect.movement;
        if (effect.maxHealth) {
            newStats.maxHealth += effect.maxHealth;
            newStats.health += effect.maxHealth;
        }

        return {
            units: {
                ...state.units,
                [unitId]: {
                    ...unit,
                    stats: newStats,
                    promotions: [...(unit.promotions || []), promotionId]
                }
            }
        };
    }),

    upgradeUnit: (unitId) => {
        const state = useGameStore.getState();
        const unit = state.units[unitId];
        if (!unit) return false;
        const upgradeInfo = (GAME_CONFIG.UNIT_UPGRADES as Record<string, { to: string; cost: number; requiredTech: string }>)[unit.type];
        if (!upgradeInfo) return false;

        if (!state.researchedTechIds.includes(upgradeInfo.requiredTech)) return false;
        if (state.resources.gold < upgradeInfo.cost) return false;

        const newType = upgradeInfo.to as 'knight' | 'crossbowman' | 'ranger';
        const configKey = newType.toUpperCase() as keyof typeof GAME_CONFIG.UNITS;
        const newConfig = GAME_CONFIG.UNITS[configKey];
        if (!newConfig || !('ATTACK' in newConfig)) return false;

        useGameStore.setState((state) => ({
            resources: { ...state.resources, gold: state.resources.gold - upgradeInfo.cost },
            units: {
                ...state.units,
                [unitId]: {
                    ...unit,
                    type: newType,
                    name: newType.charAt(0).toUpperCase() + newType.slice(1),
                    stats: {
                        attack: newConfig.ATTACK,
                        defense: newConfig.DEFENSE,
                        movement: newConfig.MOVEMENT,
                        range: newConfig.RANGE,
                        health: unit.stats.health,
                        maxHealth: newConfig.HEALTH
                    }
                }
            }
        }));
        state.addNotification(`${unit.name} upgraded to ${newType}!`);
        return true;
    }
});
