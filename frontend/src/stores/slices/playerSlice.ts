import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { PlayerResource } from '../../types/game';

export interface PlayerSlice {
    gameStatus: 'menu' | 'playing' | 'combat' | 'victory' | 'defeat';
    timeOfDay: 'morning' | 'day' | 'evening' | 'night'; // Improvement #65
    weather: 'clear' | 'rain' | 'snow' | 'storm';       // Improvement #35
    theme: 'dark' | 'light' | 'retro'; // Improvement #84
    resources: PlayerResource;
    maxResources: PlayerResource; // Improvement #4
    turn: number;
    currentPlayerId: string;

    goldenAgePoints: number; // Improvement #10
    isGoldenAge: boolean;
    goldenAgeTurnsLeft: number;
    taxRate: number; // Improvement #11: 0-100
    notifications: string[]; // Improvement #76
    reputation: number; // Improvement #52 (0-100, warmonger penalty)
    errorLog: string[]; // Improvement #100

    // Actions for Golden Age? Maybe just update in nextTurn?
    // We can expose setGoldenAge actions if needed, or handle in MainLayout via set()
    // Ideally slice actions handle logic.
    addGoldenAgePoints: (amount: number) => void;
    setTaxRate: (rate: number) => void; // Improvement #11
    addNotification: (msg: string) => void; // Improvement #76
    modifyReputation: (amount: number) => void; // Improvement #52
    logError: (error: string) => void; // Improvement #100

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
    maxResources: {
        gold: 1000,
        mana: 100,
        food: 100,
        production: 100,
        science: 10000
    },
    turn: 1,
    currentPlayerId: 'player_1',
    timeOfDay: 'day',
    weather: 'clear',
    theme: 'dark', // Improvement #84

    goldenAgePoints: 0,
    isGoldenAge: false,
    goldenAgeTurnsLeft: 0,
    taxRate: 50, // Improvement #11: Default 50%
    notifications: [], // Improvement #76
    reputation: 100, // Improvement #52: Start neutral (100 = good)
    errorLog: [], // Improvement #100

    addGoldenAgePoints: (amount) => set((state) => {
        // This is a simple setter, but actual trigger logic might be elsewhere or here?
        // Let's keep it simple. MainLayout will check threshold and set isGoldenAge.
        return { goldenAgePoints: state.goldenAgePoints + amount };
    }),

    setTaxRate: (rate) => set({ taxRate: Math.max(0, Math.min(100, rate)) }),

    addNotification: (msg) => set((state) => ({
        notifications: [...state.notifications.slice(-9), `[T${state.turn}] ${msg}`] // Keep last 10
    })),

    // Improvement #52: Reputation System
    modifyReputation: (amount) => set((state) => ({
        reputation: Math.max(0, Math.min(100, state.reputation + amount))
    })),

    // Improvement #100: Error Logging
    logError: (error) => set((state) => ({
        errorLog: [...state.errorLog.slice(-49), `[${new Date().toISOString()}] ${error}`] // Keep last 50
    })),

    startGame: () => set({ gameStatus: 'playing' }),

    nextTurn: () => set((state) => {
        const newUnits = { ...state.units };
        // Reset movement
        Object.keys(newUnits).forEach(key => {
            newUnits[key].movesLeft = newUnits[key].stats.movement;
        });

        // Cycle Time
        const phases: PlayerSlice['timeOfDay'][] = ['morning', 'day', 'evening', 'night'];
        const currentIdx = phases.indexOf(state.timeOfDay);
        const nextTime = phases[(currentIdx + 1) % 4];

        // Random Weather Change (20% chance)
        let nextWeather = state.weather;
        if (Math.random() < 0.2) {
            const weathers: PlayerSlice['weather'][] = ['clear', 'rain', 'snow', 'storm'];
            nextWeather = weathers[Math.floor(Math.random() * weathers.length)];
        }

        // Golden Age Turn Decrement
        let newGoldenAgeTurns = state.goldenAgeTurnsLeft;
        let newIsGoldenAge = state.isGoldenAge;
        if (state.isGoldenAge) {
            newGoldenAgeTurns = Math.max(0, state.goldenAgeTurnsLeft - 1);
            if (newGoldenAgeTurns === 0) {
                newIsGoldenAge = false;
            }
        }

        return {
            turn: state.turn + 1,
            units: newUnits,
            timeOfDay: nextTime,
            weather: nextWeather,
            goldenAgeTurnsLeft: newGoldenAgeTurns,
            isGoldenAge: newIsGoldenAge
        };
    }),

    updateResources: (newResources) =>
        set((state) => {
            const updated = { ...state.resources, ...newResources };
            // Clamp to max (Improvement #4)
            Object.keys(updated).forEach(key => {
                const k = key as keyof PlayerResource;
                if (state.maxResources[k] && updated[k] > state.maxResources[k]) {
                    updated[k] = state.maxResources[k];
                }
            });
            return { resources: updated };
        }),
});
