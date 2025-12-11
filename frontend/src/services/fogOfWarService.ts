import type { HexTile as Tile, Unit, City } from '../types/game';
import { getHexId } from '../utils/hexUtils';

/**
 * Updates the Fog of War visibility state for the map.
 * 
 * @param tiles Current map tiles
 * @param cities List of cities
 * @param units List of units
 * @param playerId The player ID to update visibility for
 * @returns A new tiles object with updated visibility
 */
export function updateFogOfWar(
    tiles: Record<string, Tile>,
    cities: Record<string, City>,
    units: Record<string, Unit>,
    playerId: string
): Record<string, Tile> {
    const newTiles = { ...tiles };

    // 1. Reset all tiles to hidden (but keep explored status)
    Object.keys(newTiles).forEach(id => {
        newTiles[id] = { ...newTiles[id], isVisible: false };
    });

    // 2. Reveal tiles around all Player Cities
    Object.values(cities).forEach(city => {
        if (city.playerId === playerId) {
            const cityTile = tiles[city.tileId];
            if (cityTile) {
                const radius = 3;
                for (let q = -radius; q <= radius; q++) {
                    const r1 = Math.max(-radius, -q - radius);
                    const r2 = Math.min(radius, -q + radius);
                    for (let r = r1; r <= r2; r++) {
                        const sCoord = -q - r;
                        const coord = {
                            q: cityTile.coordinates.q + q,
                            r: cityTile.coordinates.r + r,
                            s: cityTile.coordinates.s + sCoord
                        };
                        const id = getHexId(coord);
                        if (newTiles[id]) {
                            newTiles[id] = { ...newTiles[id], isVisible: true, isExplored: true };
                        }
                    }
                }
            }
        }
    });

    // 3. Reveal tiles around all Player Units
    Object.values(units).forEach(u => {
        if (u.playerId === playerId) {
            const uTile = tiles[u.tileId];
            if (uTile) {
                const radius = u.type === 'scout' ? 3 : 2;
                for (let q = -radius; q <= radius; q++) {
                    const r1 = Math.max(-radius, -q - radius);
                    const r2 = Math.min(radius, -q + radius);
                    for (let r = r1; r <= r2; r++) {
                        const sCoord = -q - r;
                        const coord = {
                            q: uTile.coordinates.q + q,
                            r: uTile.coordinates.r + r,
                            s: uTile.coordinates.s + sCoord
                        };
                        const id = getHexId(coord);
                        if (newTiles[id]) {
                            newTiles[id] = { ...newTiles[id], isVisible: true, isExplored: true };
                        }
                    }
                }
            }
        }
    });

    return newTiles;
}
