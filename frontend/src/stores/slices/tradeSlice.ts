import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';

// Trade Route interface for Improvement #6
export interface TradeRoute {
    id: string;
    fromCityId: string;
    toCityId: string;
    goldPerTurn: number;
    turnsRemaining: number; // Trade routes expire
    isActive: boolean;
}

// City State interface for Improvement #50
export interface CityState {
    id: string;
    name: string;
    tileId: string;
    type: 'militaristic' | 'cultural' | 'scientific' | 'mercantile';
    influence: Record<string, number>; // playerId -> influence points
    bonusActive: Record<string, boolean>; // playerId -> has bonus
}

export interface TradeSlice {
    tradeRoutes: TradeRoute[];
    cityStates: Record<string, CityState>;

    // Trade Route Actions (Improvement #6)
    createTradeRoute: (fromCityId: string, toCityId: string) => void;
    cancelTradeRoute: (routeId: string) => void;
    processTradeRoutes: () => number; // Returns total gold earned

    // City State Actions (Improvement #50)
    initializeCityStates: (count: number) => void;
    gainInfluence: (cityStateId: string, playerId: string, amount: number) => void;
    getCityStateBonus: (cityStateId: string) => string;
}

const CITY_STATE_NAMES = [
    'Rivendell', 'Gondor', 'Rohan', 'Erebor', 'Lothlórien',
    'Minas Tirith', 'Helm\'s Deep', 'Bree', 'Dale', 'Isengard',
    'Silvermoon', 'Ironforge', 'Stormwind', 'Orgrimmar', 'Darnassus'
];

const CITY_STATE_TYPES: CityState['type'][] = ['militaristic', 'cultural', 'scientific', 'mercantile'];

export const createTradeSlice: StateCreator<GameState, [], [], TradeSlice> = (set, get) => ({
    tradeRoutes: [],
    cityStates: {},

    // Improvement #6: Create Trade Route
    createTradeRoute: (fromCityId, toCityId) => set((state) => {
        const fromCity = state.cities[fromCityId];
        const toCity = state.cities[toCityId];

        if (!fromCity || !toCity) return {};
        if (fromCityId === toCityId) return {};

        // Check if route already exists
        const existingRoute = state.tradeRoutes.find(
            r => (r.fromCityId === fromCityId && r.toCityId === toCityId) ||
                (r.fromCityId === toCityId && r.toCityId === fromCityId)
        );
        if (existingRoute) return {};

        // Calculate gold based on distance (simplified: base amount)
        const baseGold = 5;
        const populationBonus = Math.floor((fromCity.population + toCity.population) / 2);
        const goldPerTurn = baseGold + populationBonus;

        const newRoute: TradeRoute = {
            id: `trade_${Date.now()}`,
            fromCityId,
            toCityId,
            goldPerTurn,
            turnsRemaining: 30, // Routes last 30 turns
            isActive: true
        };

        // Cost 25 gold to establish
        if (state.resources.gold < 25) return {};

        state.addNotification(`Trade route established: ${fromCity.name} ↔ ${toCity.name} (+${goldPerTurn} gold/turn)`);

        return {
            tradeRoutes: [...state.tradeRoutes, newRoute],
            resources: { ...state.resources, gold: state.resources.gold - 25 }
        };
    }),

    cancelTradeRoute: (routeId) => set((state) => ({
        tradeRoutes: state.tradeRoutes.filter(r => r.id !== routeId)
    })),

    processTradeRoutes: () => {
        const state = get();
        let totalGold = 0;

        const updatedRoutes = state.tradeRoutes.map(route => {
            if (route.isActive && route.turnsRemaining > 0) {
                totalGold += route.goldPerTurn;
                return { ...route, turnsRemaining: route.turnsRemaining - 1 };
            }
            return route;
        }).filter(route => route.turnsRemaining > 0); // Remove expired routes

        set({ tradeRoutes: updatedRoutes });
        return totalGold;
    },

    // Improvement #50: City States
    initializeCityStates: (count) => set((state) => {
        const newCityStates: Record<string, CityState> = {};
        const usedNames = new Set<string>();

        // Find suitable tiles (not occupied by player cities)
        const occupiedTiles = new Set(Object.values(state.cities).map(c => c.tileId));
        const availableTiles = Object.entries(state.tiles)
            .filter(([id, tile]) =>
                !occupiedTiles.has(id) &&
                tile.terrain.type !== 'water' &&
                tile.terrain.type !== 'mountain'
            )
            .map(([id]) => id);

        for (let i = 0; i < Math.min(count, availableTiles.length, CITY_STATE_NAMES.length); i++) {
            let name: string;
            do {
                name = CITY_STATE_NAMES[Math.floor(Math.random() * CITY_STATE_NAMES.length)];
            } while (usedNames.has(name));
            usedNames.add(name);

            const tileId = availableTiles[Math.floor(Math.random() * availableTiles.length)];
            const type = CITY_STATE_TYPES[Math.floor(Math.random() * CITY_STATE_TYPES.length)];

            const id = `cs_${Date.now()}_${i}`;
            newCityStates[id] = {
                id,
                name,
                tileId,
                type,
                influence: {},
                bonusActive: {}
            };
        }

        return { cityStates: { ...state.cityStates, ...newCityStates } };
    }),

    gainInfluence: (cityStateId, playerId, amount) => set((state) => {
        const cityState = state.cityStates[cityStateId];
        if (!cityState) return {};

        const currentInfluence = cityState.influence[playerId] || 0;
        const newInfluence = Math.max(0, currentInfluence + amount);

        // Threshold for bonus: 60 influence
        const hasBonus = newInfluence >= 60;

        const updatedCityState: CityState = {
            ...cityState,
            influence: { ...cityState.influence, [playerId]: newInfluence },
            bonusActive: { ...cityState.bonusActive, [playerId]: hasBonus }
        };

        if (hasBonus && !cityState.bonusActive[playerId]) {
            const bonusText = get().getCityStateBonus(cityStateId);
            state.addNotification(`${cityState.name} now allies with you! Bonus: ${bonusText}`);
        }

        return {
            cityStates: { ...state.cityStates, [cityStateId]: updatedCityState }
        };
    }),

    getCityStateBonus: (cityStateId) => {
        const state = get();
        const cityState = state.cityStates[cityStateId];
        if (!cityState) return 'Unknown';

        switch (cityState.type) {
            case 'militaristic': return '+2 Unit Experience';
            case 'cultural': return '+3 Golden Age Points/turn';
            case 'scientific': return '+5 Science/turn';
            case 'mercantile': return '+10 Gold/turn';
            default: return 'Unknown';
        }
    }
});
