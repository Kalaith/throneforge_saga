import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Import Slices
import { type MapSlice, createMapSlice } from './slices/mapSlice';
import { type UnitSlice, createUnitSlice } from './slices/unitSlice';
import { type CombatSlice, createCombatSlice } from './slices/combatSlice';
import { type PlayerSlice, createPlayerSlice } from './slices/playerSlice';
import { type ResearchSlice, createResearchSlice } from './slices/researchSlice';
import { type QuestSlice, createQuestSlice } from './slices/questSlice';
import { type TradeSlice, createTradeSlice } from './slices/tradeSlice';
import { type WonderSlice, createWonderSlice } from './slices/wonderSlice';
import { type SpySlice, createSpySlice } from './slices/spySlice';

// Combine Types
export interface GameState extends MapSlice, UnitSlice, CombatSlice, PlayerSlice, ResearchSlice, QuestSlice, TradeSlice, WonderSlice, SpySlice {
    // Shared state if any, usually covered by slices
    // We might need to redeclare shared types if slices refer to each other's data type but here we extends so it's fine.
    // However, for circular references in slices (e.g. CombatSlice using GameState units), we need GameState defined.
}

export const useGameStore = create<GameState>()(
    persist(
        (...a) => ({
            ...createMapSlice(...a),
            ...createUnitSlice(...a),
            ...createPlayerSlice(...a),
            ...createCombatSlice(...a),
            ...createResearchSlice(...a),
            ...createQuestSlice(...a),
            ...createTradeSlice(...a),
            ...createWonderSlice(...a),
            ...createSpySlice(...a),
        }),
        {
            name: 'throneforge_save',
            partialize: (state) => ({
                tiles: state.tiles,
                cities: state.cities,
                units: state.units,
                resources: state.resources,
                turn: state.turn,
                cameraPosition: state.cameraPosition,
                gameStatus: state.gameStatus,
                researchedTechIds: state.researchedTechIds,
                researchProgress: state.researchProgress,
                currentResearchId: state.currentResearchId,
                quests: state.quests,
                tradeRoutes: state.tradeRoutes,
                cityStates: state.cityStates,
                builtWonders: state.builtWonders,
                wonderProgress: state.wonderProgress,
                spies: state.spies
            }),
        }
    )
);
