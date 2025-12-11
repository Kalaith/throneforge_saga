import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { PlayerResource } from '../../types/game';
import { generateWorld, type WorldGenerationConfig } from '../../services/worldGenerator';
import { processAITurn, processBarbarians, type AIFaction, type AIDecision } from '../../services/aiEngine';
import { calculateCombatResult } from '../../services/combatService';


export interface PlayerSlice {
    gameStatus: 'menu' | 'playing' | 'combat' | 'victory' | 'defeat';
    timeOfDay: 'morning' | 'day' | 'evening' | 'night';
    weather: 'clear' | 'rain' | 'snow' | 'storm';
    theme: 'dark' | 'light' | 'retro';
    resources: PlayerResource;
    maxResources: PlayerResource;
    turn: number;
    currentPlayerId: string;

    // AI Factions tracking
    aiFactions: AIFaction[];
    difficulty: WorldGenerationConfig['difficulty'];

    goldenAgePoints: number;
    isGoldenAge: boolean;
    goldenAgeTurnsLeft: number;
    taxRate: number;
    notifications: string[];
    reputation: number;
    errorLog: string[];

    addGoldenAgePoints: (amount: number) => void;
    setTaxRate: (rate: number) => void;
    addNotification: (msg: string) => void;
    modifyReputation: (amount: number) => void;
    logError: (error: string) => void;

    startGame: (config?: Partial<WorldGenerationConfig>) => void;
    nextTurn: () => void;
    updateResources: (resources: Partial<PlayerResource>) => void;
    checkVictoryConditions: () => 'victory' | 'defeat' | null;
    processAITurns: () => void;
}

export const createPlayerSlice: StateCreator<GameState, [], [], PlayerSlice> = (set, get) => ({
    gameStatus: 'menu',
    resources: {
        gold: 100,
        mana: 50,
        food: 10,
        production: 10,
        science: 0,
    },
    maxResources: {
        gold: 10000,
        mana: 500,
        food: 500,
        production: 500,
        science: 100000
    },
    turn: 1,
    currentPlayerId: 'player_1',
    timeOfDay: 'day',
    weather: 'clear',
    theme: 'dark',

    // AI tracking
    aiFactions: [],
    difficulty: 'warlord',

    goldenAgePoints: 0,
    isGoldenAge: false,
    goldenAgeTurnsLeft: 0,
    taxRate: 50,
    notifications: [],
    reputation: 100,
    errorLog: [],

    addGoldenAgePoints: (amount) => set((state) => ({
        goldenAgePoints: state.goldenAgePoints + amount
    })),

    setTaxRate: (rate) => set({ taxRate: Math.max(0, Math.min(100, rate)) }),

    addNotification: (msg) => set((state) => ({
        notifications: [...state.notifications.slice(-19), `[T${state.turn}] ${msg}`]
    })),

    modifyReputation: (amount) => set((state) => ({
        reputation: Math.max(0, Math.min(100, state.reputation + amount))
    })),

    logError: (error) => set((state) => ({
        errorLog: [...state.errorLog.slice(-49), `[${new Date().toISOString()}] ${error}`]
    })),

    // Full game initialization with world generation
    startGame: (config) => {
        const worldConfig: WorldGenerationConfig = {
            mapSize: config?.mapSize || 'small',
            numAIOpponents: config?.numAIOpponents ?? 2,
            difficulty: config?.difficulty || 'warlord',
        };

        try {
            const world = generateWorld(worldConfig);

            set({
                gameStatus: 'playing',
                tiles: world.tiles,
                cities: world.cities,
                units: world.units,
                cityStates: world.cityStates,
                aiFactions: world.aiFactions as AIFaction[],
                difficulty: worldConfig.difficulty,
                turn: 1,
                resources: {
                    gold: 100,
                    mana: 50,
                    food: 20,
                    production: 20,
                    science: 0,
                },
                notifications: ['🎮 Welcome to Throneforge Saga! Build your empire and conquer the world!'],
                selectedTileId: null,
                selectedUnitId: null,
            });
        } catch (error) {
            console.error('Failed to generate world:', error);
            set((state) => ({
                errorLog: [...state.errorLog, `World generation failed: ${error}`]
            }));
        }
    },

    nextTurn: () => set((state) => {
        const newUnits = { ...state.units };

        // Reset movement for all units
        Object.keys(newUnits).forEach(key => {
            newUnits[key].movesLeft = newUnits[key].stats.movement;
        });

        // Cycle Time of Day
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
            Object.keys(updated).forEach(key => {
                const k = key as keyof PlayerResource;
                if (state.maxResources[k] && updated[k] > state.maxResources[k]) {
                    updated[k] = state.maxResources[k];
                }
            });
            return { resources: updated };
        }),

    // Check for victory or defeat conditions
    checkVictoryConditions: () => {
        const state = get();
        const playerCities = Object.values(state.cities).filter(c => c.playerId === 'player_1');

        // Defeat: Player has no cities
        if (playerCities.length === 0) {
            set({ gameStatus: 'defeat' });
            return 'defeat';
        }

        // Victory: All AI capitals captured (player controls all non-player capitals)
        const aiCapitalsRemaining = state.aiFactions.filter(faction => {
            const capital = state.cities[faction.capitalId];
            return capital && capital.playerId === faction.id;
        });

        if (state.aiFactions.length > 0 && aiCapitalsRemaining.length === 0) {
            set({ gameStatus: 'victory' });
            return 'victory';
        }

        // Victory: Domination - control 75% of all cities
        const totalCities = Object.values(state.cities).length;
        if (totalCities > 3 && playerCities.length >= totalCities * 0.75) {
            set({ gameStatus: 'victory' });
            return 'victory';
        }

        return null;
    },

    // Process AI faction turns
    processAITurns: () => {
        const state = get();

        // Process each AI faction
        state.aiFactions.forEach(faction => {
            const decisions = processAITurn(
                faction,
                state.units,
                state.cities,
                state.tiles,
                ['player_1']
            );

            // Execute AI decisions
            decisions.forEach(decision => {
                executeAIDecision(decision, set, get);
            });
        });

        // Process barbarians
        const barbarianDecisions = processBarbarians(
            state.units,
            state.tiles,
            ['player_1']
        );

        barbarianDecisions.forEach(decision => {
            executeAIDecision(decision, set, get);
        });
    },
});

// Helper function to execute AI decisions
function executeAIDecision(
    decision: AIDecision,
    set: (partial: Partial<GameState> | ((state: GameState) => Partial<GameState>)) => void,
    get: () => GameState
) {
    const state = get();

    switch (decision.type) {
        case 'move':
            if (decision.unitId && decision.targetTileId) {
                const unit = state.units[decision.unitId];
                if (unit && unit.movesLeft > 0) {
                    set((s) => ({
                        units: {
                            ...s.units,
                            [decision.unitId!]: {
                                ...unit,
                                tileId: decision.targetTileId!,
                                movesLeft: unit.movesLeft - 1,
                            }
                        }
                    }));
                }
            }
            break;

        case 'attack':
            // Simple combat resolution for AI
            if (decision.unitId && decision.targetUnitId) {
                const attacker = state.units[decision.unitId];
                const defender = state.units[decision.targetUnitId];

                if (attacker && defender) {
                    const defenderTile = state.tiles[defender.tileId];
                    if (!defenderTile) break;

                    const combatResult = calculateCombatResult(attacker, defender, defenderTile);
                    const newUnits = { ...state.units };

                    if (combatResult.result === 'attacker_wins') {
                        // Defender dies
                        delete newUnits[decision.targetUnitId!];

                        // Move attacker to defender's tile and apply counter-damage
                        newUnits[decision.unitId!] = {
                            ...attacker,
                            tileId: defender.tileId,
                            movesLeft: 0,
                            experience: attacker.experience + 10,
                            stats: { ...attacker.stats, health: attacker.stats.health - combatResult.counterDamage }
                        };

                        set({ units: newUnits });

                        // Notify player if their unit died
                        if (defender.playerId === 'player_1') {
                            set((s) => ({
                                notifications: [...s.notifications.slice(-19),
                                `[T${s.turn}] ⚔️ Your ${defender.name} was defeated by ${attacker.name}!`]
                            }));
                        }
                    } else if (combatResult.result === 'defender_wins') {
                        // Attacker dies
                        delete newUnits[decision.unitId!];

                        // Defender survives and gains XP
                        newUnits[decision.targetUnitId!] = {
                            ...defender,
                            experience: defender.experience + 10,
                            stats: { ...defender.stats, health: defender.stats.health - combatResult.damage }
                        };

                        set({ units: newUnits });

                        // Notify player of victory
                        if (defender.playerId === 'player_1') {
                            set((s) => ({
                                notifications: [...s.notifications.slice(-19),
                                `[T${s.turn}] 🛡️ Your ${defender.name} defended against ${attacker.name}!`]
                            }));
                        }
                    } else {
                        // Both survive
                        newUnits[decision.unitId!] = {
                            ...attacker,
                            movesLeft: 0,
                            stats: { ...attacker.stats, health: attacker.stats.health - combatResult.counterDamage }
                        };
                        newUnits[decision.targetUnitId!] = {
                            ...defender,
                            stats: { ...defender.stats, health: defender.stats.health - combatResult.damage }
                        };

                        set({ units: newUnits });
                    }
                }
            }
            break;

        case 'train':
            if (decision.cityId && decision.itemId) {
                const city = state.cities[decision.cityId];
                if (city && city.productionQueue.length < 5) {
                    set((s) => ({
                        cities: {
                            ...s.cities,
                            [decision.cityId!]: {
                                ...city,
                                productionQueue: [...city.productionQueue, decision.itemId!]
                            }
                        }
                    }));
                }
            }
            break;

        case 'found_city':
            if (decision.unitId && decision.targetTileId) {
                const settler = state.units[decision.unitId];
                if (settler && settler.type === 'settler') {
                    const cityId = `city_${settler.playerId}_${Date.now()}`;
                    const cityNames = ['Newhold', 'Outpost', 'Settlement', 'Colony', 'Frontier'];
                    const cityName = cityNames[Math.floor(Math.random() * cityNames.length)];

                    // Remove settler
                    const newUnits = { ...state.units };
                    delete newUnits[decision.unitId];

                    // Create city
                    const newTiles = { ...state.tiles };
                    newTiles[decision.targetTileId] = {
                        ...newTiles[decision.targetTileId],
                        cityId,
                    };

                    set((s) => ({
                        units: newUnits,
                        tiles: newTiles,
                        cities: {
                            ...s.cities,
                            [cityId]: {
                                id: cityId,
                                name: cityName,
                                playerId: settler.playerId,
                                tileId: decision.targetTileId!,
                                population: 1,
                                buildings: [],
                                productionQueue: [],
                                currentProductionProgress: 0,
                                happiness: 10,
                                amenities: 0,
                            }
                        }
                    }));
                }
            }
            break;
    }
}
