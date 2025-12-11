import { type HexCoordinate, type HexTile, type TerrainType } from '../types/game';

const HEX_SIZE = 60;

export const hexToPixel = (hex: HexCoordinate): { x: number; y: number } => {
    const x = HEX_SIZE * (Math.sqrt(3) * hex.q + (Math.sqrt(3) / 2) * hex.r);
    const y = HEX_SIZE * ((3 / 2) * hex.r);
    return { x, y };
};

export const pixelToHex = (x: number, y: number): HexCoordinate => {
    const q = ((Math.sqrt(3) / 3) * x - (1 / 3) * y) / HEX_SIZE;
    const r = ((2 / 3) * y) / HEX_SIZE;
    return hexRound({ q, r, s: -q - r });
};

const hexRound = (hex: HexCoordinate): HexCoordinate => {
    let q = Math.round(hex.q);
    let r = Math.round(hex.r);
    let s = Math.round(hex.s);

    const q_diff = Math.abs(q - hex.q);
    const r_diff = Math.abs(r - hex.r);
    const s_diff = Math.abs(s - hex.s);

    if (q_diff > r_diff && q_diff > s_diff) {
        q = -r - s;
    } else if (r_diff > s_diff) {
        r = -q - s;
    } else {
        s = -q - r;
    }
    return { q, r, s };
};

export const getHexId = (hex: HexCoordinate) => `${hex.q},${hex.r},${hex.s}`;

export const hexDistance = (a: HexCoordinate, b: HexCoordinate): number => {
    return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s));
};

export const getNeighbors = (hex: HexCoordinate): HexCoordinate[] => {
    const directions = [
        { q: 1, r: 0, s: -1 }, { q: 1, r: -1, s: 0 }, { q: 0, r: -1, s: 1 },
        { q: -1, r: 0, s: 1 }, { q: -1, r: 1, s: 0 }, { q: 0, r: 1, s: -1 }
    ];
    return directions.map(d => ({ q: hex.q + d.q, r: hex.r + d.r, s: hex.s + d.s }));
};

const NATURAL_WONDERS = [
    { name: "Mount Doom", type: 'mountain', effect: "+5 Production" },
    { name: "Fountain of Youth", type: 'water', effect: "Units heal fully" },
    { name: "Crystal Caves", type: 'mountain', effect: "+5 Science" },
    { name: "Ancient Ruins", type: 'forest', effect: "+20 Gold" },
]; // Improvement #33

export const generateMap = (radius: number): Record<string, HexTile> => {
    const tiles: Record<string, HexTile> = {};
    let placedWonders = 0;

    for (let q = -radius; q <= radius; q++) {
        const r1 = Math.max(-radius, -q - radius);
        const r2 = Math.min(radius, -q + radius);
        for (let r = r1; r <= r2; r++) {
            const s = -q - r;
            const coord = { q, r, s };
            const id = getHexId(coord);
            const terrain = getRandomTerrain();

            // Check for Wonder Spawn (Improvement #33)
            let wonderData = undefined;
            if (placedWonders < 3 && Math.random() < 0.02 && terrain.type !== 'plains' && terrain.type !== 'snow') {
                const wonderProto = NATURAL_WONDERS[Math.floor(Math.random() * NATURAL_WONDERS.length)];
                // Simple matching to avoid weird terrains
                if (wonderProto.type === terrain.type || (wonderProto.type === 'mountain' && terrain.type === 'desert') || (wonderProto.type === 'forest' && terrain.type === 'forest')) {
                    wonderData = wonderProto;
                    placedWonders++;
                }
            }

            tiles[id] = {
                id,
                coordinates: coord,
                terrain,
                isVisible: true,
                isExplored: true,
                hasRiver: Math.random() < 0.15, // 15% chance for a river (Improvement #31)
                hasRoad: Math.random() < 0.10, // 10% chance for an ancient road (Improvement #32)
                luxuryResource: (!wonderData && Math.random() < 0.05 && terrain.type !== 'water')
                    ? (['gold_ore', 'gems', 'silk', 'spices'][Math.floor(Math.random() * 4)] as any)
                    : undefined, // Improvement #5

                // Improvement #8: Strategic Resources (Iron on mountains, Horses on plains, Mithril rare on mountains)
                strategicResource: (!wonderData && Math.random() < 0.08 && terrain.type !== 'water')
                    ? (terrain.type === 'mountain'
                        ? (Math.random() < 0.3 ? 'mithril' : 'iron')
                        : (terrain.type === 'plains' && Math.random() < 0.5 ? 'horses' : undefined))
                    : undefined,

                isNaturalWonder: !!wonderData,
                wonderName: wonderData?.name,
                wonderEffect: wonderData?.effect,

                // Improvement #34: Ruins/Dungeons
                hasRuins: !wonderData && Math.random() < 0.05 && terrain.type === 'plains'
            };

            // Improvement #63: Trigger Eureka for Mining if resource found
            if (tiles[id].luxuryResource === 'gold_ore' || tiles[id].luxuryResource === 'gems') {
                // We can't easily trigger the store action here because we are in a utility function.
                // We should trigger it where map is generated or explored.
                // Since this is 'generateMap', it happens at start.
                // It's better to trigger when the USER explores it.
            }
        }
    }
    return tiles;
};

// Improvement #36: Enhanced terrain generation with new biomes
const getRandomTerrain = (): TerrainType => {
    const roll = Math.random();
    if (roll < 0.08) return { type: 'water', movementCost: 99, defenseBonus: 0 };
    if (roll < 0.15) return { type: 'mountain', movementCost: 3, defenseBonus: 2 };
    if (roll < 0.30) return { type: 'forest', movementCost: 2, defenseBonus: 1 };
    if (roll < 0.40) return { type: 'plains', movementCost: 1, defenseBonus: 0 };
    if (roll < 0.50) return { type: 'desert', movementCost: 2, defenseBonus: 0 };
    if (roll < 0.58) return { type: 'snow', movementCost: 2, defenseBonus: 0 };
    // New biomes (Improvement #36)
    if (roll < 0.68) return { type: 'jungle', movementCost: 3, defenseBonus: 2 }; // Dense, good defense
    if (roll < 0.78) return { type: 'tundra', movementCost: 2, defenseBonus: 0 }; // Cold wasteland
    if (roll < 0.88) return { type: 'swamp', movementCost: 3, defenseBonus: -1 }; // Difficult terrain, no cover
    if (roll < 0.95) return { type: 'volcanic', movementCost: 2, defenseBonus: 1 }; // Dangerous but defensible
    return { type: 'plains', movementCost: 1, defenseBonus: 0 };
};
