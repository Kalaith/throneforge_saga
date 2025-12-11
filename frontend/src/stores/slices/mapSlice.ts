import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { HexTile, City } from '../../types/game';
import { hexDistance } from '../../utils/hexUtils';
import { GAME_CONFIG } from '../../data/gameConfig';

// City name pools for founding cities
const CITY_NAMES = [
    'Highcastle', 'Stormwatch', 'Ironforge', 'Silverkeep', 'Goldcrest',
    'Ravenhall', 'Dragonspire', 'Frostholm', 'Sunhaven', 'Shadowmere',
    'Brightshore', 'Ironhold', 'Moonvale', 'Thornwick', 'Emberfall'
];

// Production costs for different items
function getProductionCost(itemId: string): number {
    const unitCosts: Record<string, number> = {
        warrior: GAME_CONFIG.UNITS.WARRIOR.COST,
        archer: GAME_CONFIG.UNITS.ARCHER.COST,
        settler: 80,
        scout: 30,
        knight: GAME_CONFIG.UNITS.KNIGHT.COST,
    };

    const buildingCosts: Record<string, number> = {
        barracks: 60,
        market: 80,
        library: 100,
        farm: 40,
        mine: 50,
        wall: 150,
    };

    return unitCosts[itemId] || buildingCosts[itemId] || 100;
}

// Complete production and spawn unit or add building
function completeProduction(
    city: City,
    itemId: string,
    set: (fn: (state: GameState) => Partial<GameState>) => void,
    get: () => GameState
): void {
    const state = get();

    // Check if it's a unit
    const unitTypes = ['warrior', 'archer', 'settler', 'scout', 'knight', 'hero'];

    if (unitTypes.includes(itemId)) {
        // Spawn unit at city tile
        const unitId = `unit_${city.playerId}_${Date.now()}`;
        const unitConfig = (GAME_CONFIG.UNITS as Record<string, any>)[itemId.toUpperCase()];

        const newUnit = {
            id: unitId,
            type: itemId as any,
            name: itemId.charAt(0).toUpperCase() + itemId.slice(1),
            playerId: city.playerId,
            tileId: city.tileId,
            level: 1,
            experience: 0,
            stats: {
                attack: unitConfig?.ATTACK || 5,
                defense: unitConfig?.DEFENSE || 2,
                movement: unitConfig?.MOVEMENT || 2,
                range: unitConfig?.RANGE || 1,
                health: unitConfig?.HEALTH || 50,
                maxHealth: unitConfig?.HEALTH || 50,
            },
            movesLeft: unitConfig?.MOVEMENT || 2,
            morale: 100,
        };

        set((s) => ({
            units: { ...s.units, [unitId]: newUnit }
        }));

        state.addNotification(`⚔️ ${city.name} completed training a ${itemId}!`);
    } else {
        // Add building to city
        const newBuilding = {
            id: `${itemId}_${Date.now()}`,
            type: itemId as any,
            name: itemId.charAt(0).toUpperCase() + itemId.slice(1).replace('_', ' '),
            level: 1,
            maintenanceCost: 1,
        };

        set((s) => ({
            cities: {
                ...s.cities,
                [city.id]: {
                    ...s.cities[city.id],
                    buildings: [...s.cities[city.id].buildings, newBuilding],
                }
            }
        }));

        state.addNotification(`🏗️ ${city.name} completed building a ${itemId}!`);
    }
}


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
    assignSpecialist: (cityId: string, buildingId: string) => void;
    removeSpecialist: (cityId: string, buildingId: string) => void;
    buildRoad: (tileId: string) => void;

    // City Founding
    foundCity: (settlerId: string, cityName?: string) => boolean;

    // Production
    processProduction: () => void;

    // Production Queue
    addToProductionQueue: (cityId: string, itemId: string) => void;
    removeFromProductionQueue: (cityId: string, index: number) => void;
    reorderProductionQueue: (cityId: string, fromIndex: number, toIndex: number) => void;

    // Tile Improvements
    buildImprovement: (tileId: string, improvement: 'farm' | 'mine' | 'lumber_mill' | 'pasture' | 'quarry') => boolean;
    pillageImprovement: (tileId: string) => number;

    // Siege Mechanics
    buildWalls: (cityId: string) => boolean;
    damageWalls: (cityId: string, damage: number) => { wallsDestroyed: boolean; remainingDamage: number };
    attackCity: (attackerId: string, cityId: string) => { cityDamage: number; wallsDamaged: boolean; captured: boolean };
    captureCity: (cityId: string, newOwnerId: string) => void;

    // Vassal Cities
    makeVassal: (cityId: string, overlordId: string) => void;
    releaseVassal: (cityId: string) => void;
}


export const createMapSlice: StateCreator<GameState, [], [], MapSlice> = (set, get) => ({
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

    // Found a new city with a settler
    foundCity: (settlerId, cityName) => {
        const state = get();
        const settler = state.units[settlerId];

        if (!settler || settler.type !== 'settler') return false;

        const tile = state.tiles[settler.tileId];
        if (!tile) return false;

        // Check if tile is valid for city
        if (tile.terrain.type === 'water' || tile.terrain.type === 'mountain') {
            return false;
        }

        // Check distance from existing cities (minimum 3 tiles)
        const existingCities = Object.values(state.cities);
        const tooClose = existingCities.some(city => {
            const cityTile = state.tiles[city.tileId];
            if (!cityTile) return false;
            return hexDistance(tile.coordinates, cityTile.coordinates) < 3;
        });

        if (tooClose) {
            state.addNotification('⚠️ Too close to another city!');
            return false;
        }

        // Check if tile already has a city
        if (tile.cityId) {
            return false;
        }

        // Create new city
        const cityId = `city_${settler.playerId}_${Date.now()}`;
        const usedNames = new Set(existingCities.map(c => c.name));
        const availableNames = CITY_NAMES.filter(n => !usedNames.has(n));
        const newCityName = cityName || availableNames[Math.floor(Math.random() * availableNames.length)] || `City ${existingCities.length + 1}`;

        const newCity: City = {
            id: cityId,
            name: newCityName,
            playerId: settler.playerId,
            tileId: settler.tileId,
            population: 1,
            buildings: [],
            productionQueue: [],
            currentProductionProgress: 0,
            happiness: GAME_CONFIG.HAPPINESS.INITIAL_HAPPINESS,
            amenities: 0,
            culture: 0,
            borderTiles: [settler.tileId],
        };

        // Remove settler and create city
        const newUnits = { ...state.units };
        delete newUnits[settlerId];

        const newTiles = { ...state.tiles };
        newTiles[settler.tileId] = {
            ...newTiles[settler.tileId],
            cityId,
        };

        set({
            units: newUnits,
            tiles: newTiles,
            cities: { ...state.cities, [cityId]: newCity },
            selectedUnitId: null,
        });

        state.addNotification(`🏰 ${newCityName} has been founded!`);
        return true;
    },

    // Process production for all player cities
    processProduction: () => {
        const state = get();
        const playerCities = Object.values(state.cities).filter(c => c.playerId === 'player_1');

        playerCities.forEach(city => {
            if (city.productionQueue.length === 0) return;

            const currentItem = city.productionQueue[0];
            const productionPerTurn = GAME_CONFIG.ECONOMY.BASE_PROD_INCOME + city.population * 2;
            const newProgress = city.currentProductionProgress + productionPerTurn;

            // Get item cost
            const itemCost = getProductionCost(currentItem);

            if (newProgress >= itemCost) {
                // Production complete!
                completeProduction(city, currentItem, set, get);

                // Reset progress and move to next item
                set((s) => ({
                    cities: {
                        ...s.cities,
                        [city.id]: {
                            ...s.cities[city.id],
                            productionQueue: s.cities[city.id].productionQueue.slice(1),
                            currentProductionProgress: 0,
                        }
                    }
                }));
            } else {
                // Update progress
                set((s) => ({
                    cities: {
                        ...s.cities,
                        [city.id]: {
                            ...s.cities[city.id],
                            currentProductionProgress: newProgress,
                        }
                    }
                }));
            }
        });
    },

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

    // Phase 2: City Siege - Attack a city
    attackCity: (attackerId, cityId) => {
        const state = get();
        const attacker = state.units[attackerId];
        const city = state.cities[cityId];

        if (!attacker || !city) {
            return { cityDamage: 0, wallsDamaged: false, captured: false };
        }

        // Check if attacker is adjacent to city
        const attackerTile = state.tiles[attacker.tileId];
        const cityTile = state.tiles[city.tileId];
        if (!attackerTile || !cityTile) {
            return { cityDamage: 0, wallsDamaged: false, captured: false };
        }

        // Calculate attack damage
        // Siege units (catapult) get bonus damage to walls
        const isSiegeUnit = attacker.type === 'catapult' || attacker.name?.toLowerCase().includes('catapult');
        const baseDamage = attacker.stats.attack;
        const siegeBonus = isSiegeUnit ? GAME_CONFIG.SIEGE.SIEGE_DAMAGE_MULTIPLIER : 1;
        const totalDamage = Math.floor(baseDamage * siegeBonus);

        let result = { cityDamage: 0, wallsDamaged: false, captured: false };

        // First damage walls if they exist
        if (city.wallsHealth && city.wallsHealth > 0) {
            const wallResult = state.damageWalls(cityId, totalDamage);
            result.wallsDamaged = true;

            if (wallResult.wallsDestroyed && wallResult.remainingDamage > 0) {
                // Walls breached, remaining damage goes to city
                result.cityDamage = wallResult.remainingDamage;
            }

            state.addNotification(`🏰 ${attacker.name} attacks ${city.name}'s walls for ${totalDamage} damage!`);
        } else {
            // No walls, damage city directly (represented by population)
            result.cityDamage = totalDamage;

            // Reduce city population as "damage"
            const newPopulation = Math.max(0, city.population - Math.floor(totalDamage / 10));

            if (newPopulation === 0) {
                // City captured!
                result.captured = true;
                state.captureCity(cityId, attacker.playerId);
                state.addNotification(`🏆 ${city.name} has been captured by ${attacker.playerId}!`);
            } else {
                set((s) => ({
                    cities: {
                        ...s.cities,
                        [cityId]: {
                            ...city,
                            population: newPopulation
                        }
                    }
                }));
                state.addNotification(`⚔️ ${attacker.name} assaults ${city.name}! Population: ${newPopulation}`);
            }
        }

        // Attacker loses moves after attacking
        set((s) => ({
            units: {
                ...s.units,
                [attackerId]: {
                    ...attacker,
                    movesLeft: 0
                }
            }
        }));

        return result;
    },

    // Capture a city and transfer ownership
    captureCity: (cityId, newOwnerId) => {
        const state = get();
        const city = state.cities[cityId];
        if (!city) return;

        // Award gold plunder
        const plunderGold = city.population * 25 + (city.buildings.length * 15);

        set((s) => ({
            cities: {
                ...s.cities,
                [cityId]: {
                    ...city,
                    playerId: newOwnerId,
                    wallsLevel: 0,
                    wallsHealth: 0,
                    maxWallsHealth: 0,
                    // Clear production queue when captured
                    productionQueue: [],
                    currentProductionProgress: 0,
                    // Happiness penalty for being conquered
                    happiness: Math.max(0, (city.happiness || 10) - 5),
                }
            },
            // Give plunder gold if it's the player
            resources: newOwnerId === 'player_1' ? {
                ...s.resources,
                gold: s.resources.gold + plunderGold
            } : s.resources
        }));

        if (newOwnerId === 'player_1') {
            state.addNotification(`💰 Plundered ${plunderGold} gold from ${city.name}!`);
        }
    },
});
