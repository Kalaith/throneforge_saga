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
});
