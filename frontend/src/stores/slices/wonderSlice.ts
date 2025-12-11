import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import { GAME_CONFIG } from '../../data/gameConfig';

// Improvement #7: Wonder Construction
export interface BuiltWonder {
    id: string;
    wonderId: string;
    cityId: string;
    playerId: string;
    completedTurn: number;
}

export interface WonderSlice {
    builtWonders: BuiltWonder[];
    wonderProgress: Record<string, number>; // cityId_wonderId -> production progress

    startWonderConstruction: (cityId: string, wonderId: string) => boolean;
    addWonderProgress: (cityId: string, wonderId: string, amount: number) => boolean;
    getWonderBonus: (bonusType: string) => number;
    isWonderBuilt: (wonderId: string) => boolean;
    canBuildWonder: (wonderId: string) => boolean;
}

export const createWonderSlice: StateCreator<GameState, [], [], WonderSlice> = (set, get) => ({
    builtWonders: [],
    wonderProgress: {},

    startWonderConstruction: (cityId, wonderId) => {
        const state = get();

        // Check if wonder is already built globally
        if (state.builtWonders.some(w => w.wonderId === wonderId)) {
            state.addNotification?.(`Wonder "${wonderId}" has already been built!`);
            return false;
        }

        // Check if city already has a wonder in progress
        const progressKey = `${cityId}_${wonderId}`;
        if (state.wonderProgress[progressKey] !== undefined) {
            return false; // Already in progress
        }

        set((s) => ({
            wonderProgress: {
                ...s.wonderProgress,
                [progressKey]: 0
            }
        }));

        return true;
    },

    addWonderProgress: (cityId, wonderId, amount) => {
        const state = get();
        const progressKey = `${cityId}_${wonderId}`;
        const currentProgress = state.wonderProgress[progressKey];

        if (currentProgress === undefined) return false;

        const wonder = GAME_CONFIG.WONDERS.find(w => w.id === wonderId);
        if (!wonder) return false;

        const newProgress = currentProgress + amount;

        if (newProgress >= wonder.cost) {
            // Wonder completed!
            const newWonder: BuiltWonder = {
                id: `wonder_${Date.now()}`,
                wonderId,
                cityId,
                playerId: state.currentPlayerId,
                completedTurn: state.turn
            };

            set((s) => {
                const newWonderProgress = { ...s.wonderProgress };
                delete newWonderProgress[progressKey];

                return {
                    builtWonders: [...s.builtWonders, newWonder],
                    wonderProgress: newWonderProgress
                };
            });

            state.addNotification?.(`🎉 Wonder "${wonder.name}" completed in your city!`);
            return true;
        }

        set((s) => ({
            wonderProgress: {
                ...s.wonderProgress,
                [progressKey]: newProgress
            }
        }));

        return false;
    },

    getWonderBonus: (bonusType) => {
        const state = get();
        let totalBonus = 0;

        state.builtWonders.forEach(builtWonder => {
            if (builtWonder.playerId === state.currentPlayerId) {
                const wonder = GAME_CONFIG.WONDERS.find(w => w.id === builtWonder.wonderId);
                if (wonder && wonder.bonusType === bonusType) {
                    totalBonus += wonder.bonusValue;
                }
            }
        });

        return totalBonus;
    },

    isWonderBuilt: (wonderId) => {
        return get().builtWonders.some(w => w.wonderId === wonderId);
    },

    canBuildWonder: (wonderId) => {
        return !get().builtWonders.some(w => w.wonderId === wonderId);
    }
});
