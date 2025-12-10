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

export const generateMap = (radius: number): Record<string, HexTile> => {
    const tiles: Record<string, HexTile> = {};

    for (let q = -radius; q <= radius; q++) {
        const r1 = Math.max(-radius, -q - radius);
        const r2 = Math.min(radius, -q + radius);
        for (let r = r1; r <= r2; r++) {
            const s = -q - r;
            const coord = { q, r, s };
            const id = getHexId(coord);
            tiles[id] = {
                id,
                coordinates: coord,
                terrain: getRandomTerrain(),
                isVisible: true, // Visible for MVP
                isExplored: true,
            };
        }
    }
    return tiles;
};

const getRandomTerrain = (): TerrainType => {
    const roll = Math.random();
    if (roll < 0.1) return { type: 'water', movementCost: 99, defenseBonus: 0 };
    if (roll < 0.3) return { type: 'mountain', movementCost: 3, defenseBonus: 2 };
    if (roll < 0.6) return { type: 'forest', movementCost: 2, defenseBonus: 1 };
    return { type: 'plains', movementCost: 1, defenseBonus: 0 };
};
