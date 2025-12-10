import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { Unit } from '../../types/game';

export interface UnitSlice {
    units: Record<string, Unit>;
    selectedUnitId: string | null;
    addUnit: (unit: Unit) => void;
    selectUnit: (unitId: string | null) => void;
    moveUnit: (unitId: string, targetTileId: string) => void;
}

export const createUnitSlice: StateCreator<GameState, [], [], UnitSlice> = (set) => ({
    units: {},
    selectedUnitId: null,
    addUnit: (unit) => set((state) => ({ units: { ...state.units, [unit.id]: unit } })),
    selectUnit: (unitId) => set({ selectedUnitId: unitId, selectedTileId: null }),
    moveUnit: (unitId, targetTileId) => set((state) => {
        const unit = state.units[unitId];
        if (!unit || unit.movesLeft <= 0) return {};

        return {
            units: {
                ...state.units,
                [unitId]: {
                    ...unit,
                    tileId: targetTileId,
                    movesLeft: unit.movesLeft - 1
                }
            }
        };
    }),
});
