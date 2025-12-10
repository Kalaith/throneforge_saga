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
    selectTile: (tileId: string | null) => void;
    updateCamera: (pos: { x: number; y: number; zoom: number }) => void;
}

export const createMapSlice: StateCreator<GameState, [], [], MapSlice> = (set) => ({
    tiles: {},
    cities: {},
    selectedTileId: null,
    cameraPosition: { x: 0, y: 0, zoom: 1 },

    initializeMap: (tiles) => set({ tiles }),
    addCity: (city) => set((state) => ({ cities: { ...state.cities, [city.id]: city } })),
    selectTile: (tileId) => set({ selectedTileId: tileId, selectedUnitId: null }),
    updateCamera: (pos) => set({ cameraPosition: pos }),
});
