import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { HexTile, City } from '../../types/game';

export interface MapSlice {
    tiles: Record<string, HexTile>;
    cities: Record<string, City>;
    selectedTileId: string | null;
    cameraPosition: { x: number; y: number; zoom: number };

    initializeMap: (tiles: Record<string, HexTile>) => void;
    addCity: (city: City) => void;
    updateCity: (cityId: string, updates: Partial<City>) => void;
    selectTile: (tileId: string | null) => void;
    updateCamera: (pos: { x: number; y: number; zoom: number }) => void;
    assignSpecialist: (cityId: string, buildingId: string) => void; // Improvement #2
    removeSpecialist: (cityId: string, buildingId: string) => void; // Improvement #2
    buildRoad: (tileId: string) => void; // Improvement #32

    // Improvement #74: Production Queue
    addToProductionQueue: (cityId: string, itemId: string) => void;
    removeFromProductionQueue: (cityId: string, index: number) => void;
    reorderProductionQueue: (cityId: string, fromIndex: number, toIndex: number) => void;

    // Improvement #40: Tile Improvements
    buildImprovement: (tileId: string, improvement: 'farm' | 'mine' | 'lumber_mill' | 'pasture' | 'quarry') => boolean;
    // Improvement #41: Pillaging
    pillageImprovement: (tileId: string) => number; // Returns gold gained

    // Improvement #25: Siege Mechanics
    buildWalls: (cityId: string) => boolean;
    damageWalls: (cityId: string, damage: number) => { wallsDestroyed: boolean; remainingDamage: number };
    // Improvement #13: Vassal Cities
    makeVassal: (cityId: string, overlordId: string) => void;
    releaseVassal: (cityId: string) => void;
}

export const createMapSlice: StateCreator<GameState, [], [], MapSlice> = (set) => ({
    tiles: {},
    cities: {},
    selectedTileId: null,
    cameraPosition: { x: 0, y: 0, zoom: 1 },

    initializeMap: (tiles) => set({ tiles }),
    addCity: (city) => set((state) => ({ cities: { ...state.cities, [city.id]: city } })),
    updateCity: (cityId, updates) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};
        return {
            cities: { ...state.cities, [cityId]: { ...city, ...updates } }
        };
    }),
    selectTile: (tileId) => set({ selectedTileId: tileId, selectedUnitId: null }),
    updateCamera: (pos) => set({ cameraPosition: pos }),
    assignSpecialist: (cityId, buildingId) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};
        const buildingIndex = city.buildings.findIndex(b => b.id === buildingId);
        if (buildingIndex === -1) return {};
        const building = city.buildings[buildingIndex];

        // Check slots and population
        // Logic: Specialist consumes 'population' from idle pool?
        // Or just population cap?
        // Let's assume specialist = 1 citizen. 
        // We track 'total population'.
        // We probably need to track 'assigned population' or just count it up dynamically.
        // For simple MVP: Ensure (current specialists in all buildings) < city.population

        const totalAssigned = city.buildings.reduce((sum, b) => sum + (b.assignedSpecialists || 0), 0);
        if (totalAssigned >= city.population) {
            // alert("No idle citizens available!"); // Can't alert in store. 
            return {};
        }

        if ((building.assignedSpecialists || 0) < (building.specialistSlots || 0)) {
            const newBuildings = [...city.buildings];
            newBuildings[buildingIndex] = {
                ...building,
                assignedSpecialists: (building.assignedSpecialists || 0) + 1
            };
            return {
                cities: { ...state.cities, [cityId]: { ...city, buildings: newBuildings } }
            };
        }
        return {};
    }),
    removeSpecialist: (cityId, buildingId) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};
        const buildingIndex = city.buildings.findIndex(b => b.id === buildingId);
        if (buildingIndex === -1) return {};
        const building = city.buildings[buildingIndex];

        if ((building.assignedSpecialists || 0) > 0) {
            const newBuildings = [...city.buildings];
            newBuildings[buildingIndex] = {
                ...building,
                assignedSpecialists: (building.assignedSpecialists || 0) - 1
            };
            return {
                cities: { ...state.cities, [cityId]: { ...city, buildings: newBuildings } }
            };
        }
        return {};
    }),
    buildRoad: (tileId) => set((state) => {
        const tile = state.tiles[tileId];
        if (!tile || tile.hasRoad) return {};
        // Cost? 5 gold from PlayerSlice resources?
        // Accessing other slices inside setState is tricky if they are on same level.
        // We can do `get()` if we use `get` in StateCreator args.
        // For MVP, assume cost is handled by UI caller or we check it here via get().

        // Let's just update tile for now.
        return {
            tiles: {
                ...state.tiles,
                [tileId]: { ...tile, hasRoad: true }
            }
        };
    }),

    // Improvement #74: Production Queue Management
    addToProductionQueue: (cityId, itemId) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};

        return {
            cities: {
                ...state.cities,
                [cityId]: {
                    ...city,
                    productionQueue: [...city.productionQueue, itemId]
                }
            }
        };
    }),

    removeFromProductionQueue: (cityId, index) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};

        const newQueue = [...city.productionQueue];
        newQueue.splice(index, 1);

        return {
            cities: {
                ...state.cities,
                [cityId]: {
                    ...city,
                    productionQueue: newQueue
                }
            }
        };
    }),

    reorderProductionQueue: (cityId, fromIndex, toIndex) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};

        const newQueue = [...city.productionQueue];
        const [movedItem] = newQueue.splice(fromIndex, 1);
        newQueue.splice(toIndex, 0, movedItem);

        return {
            cities: {
                ...state.cities,
                [cityId]: {
                    ...city,
                    productionQueue: newQueue
                }
            }
        };
    }),

    // Improvement #40: Tile Improvements
    buildImprovement: (tileId, improvement) => {
        let success = false;
        set((state) => {
            const tile = state.tiles[tileId];
            if (!tile) return {};

            // Check if tile already has an improvement
            if (tile.improvement) return {};

            // Check terrain compatibility
            const validCombos: Record<string, string[]> = {
                farm: ['plains', 'forest'],
                mine: ['mountain'],
                lumber_mill: ['forest', 'jungle'],
                pasture: ['plains', 'tundra'],
                quarry: ['mountain', 'desert']
            };

            if (!validCombos[improvement]?.includes(tile.terrain.type)) {
                return {};
            }

            success = true;
            return {
                tiles: {
                    ...state.tiles,
                    [tileId]: {
                        ...tile,
                        improvement,
                        improvementOwner: state.currentPlayerId
                    }
                }
            };
        });
        return success;
    },

    // Improvement #41: Pillaging
    pillageImprovement: (tileId) => {
        let goldGained = 0;
        set((state) => {
            const tile = state.tiles[tileId];
            if (!tile || !tile.improvement) return {};

            // Can only pillage enemy improvements
            if (tile.improvementOwner === state.currentPlayerId) return {};

            // Calculate gold from pillaging
            const pillageRewards: Record<string, number> = {
                farm: 15,
                mine: 25,
                lumber_mill: 20,
                pasture: 10,
                quarry: 30
            };

            goldGained = pillageRewards[tile.improvement] || 15;

            return {
                tiles: {
                    ...state.tiles,
                    [tileId]: {
                        ...tile,
                        improvement: undefined,
                        improvementOwner: undefined
                    }
                },
                resources: {
                    ...state.resources,
                    gold: state.resources.gold + goldGained
                }
            };
        });
        return goldGained;
    },

    // Improvement #25: Siege Mechanics - Build Walls
    buildWalls: (cityId) => {
        let success = false;
        set((state) => {
            const city = state.cities[cityId];
            if (!city) return {};

            const currentLevel = city.wallsLevel || 0;
            if (currentLevel >= 3) return {}; // Max level

            const wallCosts = [100, 200, 400]; // Costs for levels 1, 2, 3
            const wallHealth = [50, 100, 200];
            const cost = wallCosts[currentLevel];

            if (state.resources.gold < cost) return {};

            success = true;
            return {
                resources: { ...state.resources, gold: state.resources.gold - cost },
                cities: {
                    ...state.cities,
                    [cityId]: {
                        ...city,
                        wallsLevel: currentLevel + 1,
                        wallsHealth: wallHealth[currentLevel],
                        maxWallsHealth: wallHealth[currentLevel]
                    }
                }
            };
        });
        return success;
    },

    // Improvement #25: Siege Mechanics - Damage Walls
    damageWalls: (cityId, damage) => {
        let result = { wallsDestroyed: false, remainingDamage: 0 };
        set((state) => {
            const city = state.cities[cityId];
            if (!city || !city.wallsHealth || city.wallsHealth <= 0) {
                result = { wallsDestroyed: true, remainingDamage: damage };
                return {};
            }

            const newWallsHealth = city.wallsHealth - damage;

            if (newWallsHealth <= 0) {
                result = { wallsDestroyed: true, remainingDamage: Math.abs(newWallsHealth) };
                return {
                    cities: {
                        ...state.cities,
                        [cityId]: {
                            ...city,
                            wallsHealth: 0,
                            wallsLevel: 0
                        }
                    }
                };
            }

            result = { wallsDestroyed: false, remainingDamage: 0 };
            return {
                cities: {
                    ...state.cities,
                    [cityId]: {
                        ...city,
                        wallsHealth: newWallsHealth
                    }
                }
            };
        });
        return result;
    },

    // Improvement #13: Vassal Cities
    makeVassal: (cityId, overlordId) => set((state) => {
        const city = state.cities[cityId];
        if (!city) return {};

        return {
            cities: {
                ...state.cities,
                [cityId]: {
                    ...city,
                    isVassal: true,
                    vassalOf: overlordId,
                    autonomyLevel: 50 // Start at 50% autonomy
                }
            }
        };
    }),

    releaseVassal: (cityId) => set((state) => {
        const city = state.cities[cityId];
        if (!city || !city.isVassal) return {};

        return {
            cities: {
                ...state.cities,
                [cityId]: {
                    ...city,
                    isVassal: false,
                    vassalOf: undefined,
                    autonomyLevel: undefined
                }
            }
        };
    }),
});
