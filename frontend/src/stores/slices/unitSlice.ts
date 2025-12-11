import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { Unit } from '../../types/game';
import { GAME_CONFIG } from '../../data/gameConfig'; // Import Config

export interface UnitSlice {
    units: Record<string, Unit>;
    selectedUnitId: string | null;
    lastMoveHistory: { unitId: string, prevTileId: string } | null; // Improvement #71
    addUnit: (unit: Unit) => void;
    selectUnit: (unitId: string | null) => void;
    moveUnit: (unitId: string, targetTileId: string) => void;
    undoLastMove: () => void; // Improvement #71
    selectNextUnit: () => void; // Improvement #73
    toggleAutoExplore: (unitId: string) => void;
    setStance: (unitId: string, stance: 'normal' | 'aggressive' | 'defensive') => void;
    promoteUnit: (unitId: string, promotionId: string) => void; // Improvement #14
    upgradeUnit: (unitId: string) => boolean; // Improvement #29
}

export const createUnitSlice: StateCreator<GameState, [], [], UnitSlice> = (set) => ({
    units: {},
    selectedUnitId: null,
    lastMoveHistory: null, // Improvement #71
    addUnit: (unit) => set((state) => ({ units: { ...state.units, [unit.id]: unit } })),
    selectUnit: (unitId) => set({ selectedUnitId: unitId, selectedTileId: null }),
    moveUnit: (unitId, targetTileId) => set((state) => {
        const unit = state.units[unitId];
        if (!unit || unit.movesLeft <= 0) return {};

        // Improvement #32: Roads reduce movement cost
        const currentTile = state.tiles[unit.tileId];
        const targetTile = state.tiles[targetTileId];

        let moveCost = 1;
        if (currentTile?.hasRoad && targetTile?.hasRoad) {
            moveCost = 0.5;
        }

        // Allow moving if have enough moves (including partial)
        if (unit.movesLeft < moveCost) return {};

        return {
            // Improvement #71: Track last move for undo
            lastMoveHistory: { unitId, prevTileId: unit.tileId },
            units: {
                ...state.units,
                [unitId]: {
                    ...unit,
                    tileId: targetTileId,
                    movesLeft: Math.max(0, unit.movesLeft - moveCost),
                    // Disable auto-explore if manually moved
                    isAutoExploring: false
                }
            }
        };
    }),

    // Improvement #71: Undo last move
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
                    movesLeft: unit.movesLeft + 1 // Refund one move
                }
            }
        };
    }),

    // Improvement #73: Cycle to next unit with moves
    selectNextUnit: () => set((state) => {
        const unitList = Object.values(state.units).filter(u => u.movesLeft > 0);
        if (unitList.length === 0) return {};

        const currentIndex = unitList.findIndex(u => u.id === state.selectedUnitId);
        const nextIndex = (currentIndex + 1) % unitList.length;
        return { selectedUnitId: unitList[nextIndex].id };
    }),

    toggleAutoExplore: (unitId) => set((state) => {
        const unit = state.units[unitId];
        if (!unit) return {};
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

        // Apply Stats
        const newStats = { ...unit.stats };
        // Safe access because TS union type is strict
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
    // Improvement #29: Unit Upgrading
    upgradeUnit: (unitId) => {
        const state = useGameStore.getState();
        const unit = state.units[unitId];
        if (!unit) return false;

        const upgradeInfo = (GAME_CONFIG.UNIT_UPGRADES as Record<string, { to: string; cost: number; requiredTech: string }>)[unit.type];
        if (!upgradeInfo) return false;

        // Check if tech is researched
        if (!state.researchedTechIds.includes(upgradeInfo.requiredTech)) {
            return false;
        }

        // Check gold
        if (state.resources.gold < upgradeInfo.cost) {
            return false;
        }

        // Get new stats based on upgrade type
        const newType = upgradeInfo.to as 'knight' | 'crossbowman' | 'ranger';
        const configKey = newType.toUpperCase() as keyof typeof GAME_CONFIG.UNITS;
        const newConfig = GAME_CONFIG.UNITS[configKey];

        if (!newConfig || !('ATTACK' in newConfig)) return false;

        // Deduct gold and upgrade unit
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
                        health: unit.stats.health, // Keep current HP ratio
                        maxHealth: newConfig.HEALTH
                    }
                }
            }
        }));

        state.addNotification(`${unit.name} upgraded to ${newType}!`);
        return true;
    }
});

// Need to import useGameStore for upgradeUnit
import { useGameStore } from '../gameStore';
