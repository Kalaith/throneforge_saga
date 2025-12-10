import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { PlayerResource } from '../../types/game';

export interface PlayerSlice {
    gameStatus: 'menu' | 'playing' | 'combat';
    resources: PlayerResource;
    turn: number;
    currentPlayerId: string;

    startGame: () => void;
    nextTurn: () => void;
    updateResources: (resources: Partial<PlayerResource>) => void;
}

export const createPlayerSlice: StateCreator<GameState, [], [], PlayerSlice> = (set) => ({
    gameStatus: 'menu',
    resources: {
        gold: 100,
        mana: 50,
        food: 10,
        production: 10,
        science: 0,
    },
    turn: 1,
    currentPlayerId: 'player_1',

    startGame: () => set({ gameStatus: 'playing' }),

    nextTurn: () => set((state) => {
        const newUnits = { ...state.units };
        // Reset movement
        Object.keys(newUnits).forEach(key => {
            newUnits[key].movesLeft = newUnits[key].stats.movement;
        });
        return {
            turn: state.turn + 1,
            units: newUnits
        };
    }),

    updateResources: (newResources) =>
        set((state) => ({
            resources: { ...state.resources, ...newResources },
        })),
});
