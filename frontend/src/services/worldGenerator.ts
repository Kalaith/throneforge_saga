/**
 * World Generator Service
 * Creates a complete, playable game world with:
 * - Procedural hex map generation
 * - Player and AI faction starting positions
 * - Initial units and cities
 * - City states and barbarian camps
 */

import { type HexTile, type City, type Unit, type HexCoordinate } from '../types/game';
import { generateMap, getHexId, hexDistance, getNeighbors } from '../utils/hexUtils';
import { GAME_CONFIG } from '../data/gameConfig';

// Faction configurations for AI opponents
const AI_FACTIONS = [
    { id: 'faction_1', name: 'The Iron Horde', color: '#dc2626', personality: 'aggressive' },
    { id: 'faction_2', name: 'Verdant Conclave', color: '#16a34a', personality: 'scientific' },
    { id: 'faction_3', name: 'Golden Empire', color: '#ca8a04', personality: 'diplomatic' },
    { id: 'faction_4', name: 'Shadow Realm', color: '#7c3aed', personality: 'aggressive' },
    { id: 'faction_5', name: 'Northern Tribes', color: '#0ea5e9', personality: 'expansionist' },
];

// City name pools
const CITY_NAMES = {
    player: ['Thronehold', 'Highcastle', 'Stormwatch', 'Ironforge', 'Silverkeep', 'Goldcrest'],
    ai: [
        ['Bloodpeak', 'Wargate', 'Skullfort'],
        ['Greenwood', 'Leafshire', 'Mosshaven'],
        ['Goldspire', 'Sunhall', 'Crownburg'],
        ['Shadowmere', 'Darkhollow', 'Voidgate'],
        ['Frostheim', 'Icecrown', 'Winterhold'],
    ]
};

export interface WorldGenerationConfig {
    mapSize: 'tiny' | 'small' | 'standard' | 'large' | 'huge';
    numAIOpponents: number;
    difficulty: 'settler' | 'chieftain' | 'warlord' | 'prince' | 'king' | 'emperor' | 'deity';
}

// City State interface matching tradeSlice
interface GeneratedCityState {
    id: string;
    name: string;
    tileId: string;
    type: 'militaristic' | 'cultural' | 'scientific' | 'mercantile';
    influence: Record<string, number>;
    bonusActive: Record<string, boolean>;
}

export interface GeneratedWorld {
    tiles: Record<string, HexTile>;
    cities: Record<string, City>;
    units: Record<string, Unit>;
    aiFactions: Array<{
        id: string;
        name: string;
        color: string;
        personality: string;
        capitalId: string;
    }>;
    cityStates: Record<string, GeneratedCityState>;
    barbarianCamps: string[]; // Tile IDs where camps exist
}

/**
 * Find a suitable starting location on the map
 * Requirements: Not water, not adjacent to water, preferably plains/forest, away from other starts
 */
function findStartingLocation(
    tiles: Record<string, HexTile>,
    existingStarts: HexCoordinate[],
    minDistance: number
): HexCoordinate | null {
    const candidates: HexCoordinate[] = [];

    Object.values(tiles).forEach(tile => {
        // Must be land and not mountains
        if (tile.terrain.type === 'water' || tile.terrain.type === 'mountain') return;

        // Preferably not harsh terrain
        const isGoodTerrain = ['plains', 'forest', 'desert'].includes(tile.terrain.type);
        if (!isGoodTerrain) return;

        // Check distance from existing starts
        const tooClose = existingStarts.some(start =>
            hexDistance(tile.coordinates, start) < minDistance
        );
        if (tooClose) return;

        // Check not adjacent to water (coastal is ok for AI, but not ideal for start)
        const neighbors = getNeighbors(tile.coordinates);
        const adjacentWater = neighbors.filter(n => {
            const neighborTile = tiles[getHexId(n)];
            return neighborTile && neighborTile.terrain.type === 'water';
        }).length;

        // Prefer tiles with minimal water adjacency
        if (adjacentWater <= 1) {
            candidates.push(tile.coordinates);
        }
    });

    if (candidates.length === 0) return null;

    // Return a random good candidate
    return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Create a city at the specified location
 */
function createCity(
    id: string,
    name: string,
    playerId: string,
    tileId: string,
    isCapital: boolean = false
): City {
    return {
        id,
        name,
        playerId,
        tileId,
        population: isCapital ? 2 : 1,
        buildings: isCapital ? [
            { id: 'palace', type: 'library', name: 'Palace', level: 1, maintenanceCost: 0 }
        ] : [],
        productionQueue: [],
        currentProductionProgress: 0,
        happiness: GAME_CONFIG.HAPPINESS.INITIAL_HAPPINESS,
        amenities: isCapital ? 2 : 0,
        wallsLevel: 0,
        wallsHealth: 0,
        maxWallsHealth: 0,
        culture: 0,
        borderTiles: [tileId],
    };
}

/**
 * Create a unit at the specified location
 */
function createUnit(
    id: string,
    type: Unit['type'],
    name: string,
    playerId: string,
    tileId: string,
    stats: { attack: number; defense: number; movement: number; range: number; health: number }
): Unit {
    return {
        id,
        type,
        name,
        playerId,
        tileId,
        level: 1,
        experience: 0,
        stats: {
            ...stats,
            maxHealth: stats.health,
        },
        movesLeft: stats.movement,
        morale: 100,
    };
}

/**
 * Main world generation function
 */
export function generateWorld(config: WorldGenerationConfig): GeneratedWorld {
    const mapRadius = GAME_CONFIG.MAP.SIZES[config.mapSize].radius;
    const minStartDistance = Math.max(6, Math.floor(mapRadius / 3));

    // Generate base map
    const tiles = generateMap(mapRadius);

    // Apply fog of war - all tiles start unexplored
    Object.values(tiles).forEach(tile => {
        tile.isVisible = false;
        tile.isExplored = false;
    });

    const cities: Record<string, City> = {};
    const units: Record<string, Unit> = {};
    const aiFactions: GeneratedWorld['aiFactions'] = [];
    const startingLocations: HexCoordinate[] = [];

    // === PLAYER SETUP ===
    const playerStartCoord = findStartingLocation(tiles, startingLocations, minStartDistance);
    if (!playerStartCoord) {
        throw new Error('Could not find valid player starting location');
    }
    startingLocations.push(playerStartCoord);
    const playerStartTileId = getHexId(playerStartCoord);

    // Player capital
    const playerCapital = createCity('city_player_1', CITY_NAMES.player[0], 'player_1', playerStartTileId, true);
    cities[playerCapital.id] = playerCapital;
    tiles[playerStartTileId].cityId = playerCapital.id;

    // Reveal tiles around player start
    revealAreaAroundTile(tiles, playerStartCoord, 3);

    // Player starting units
    const playerUnits = [
        createUnit('unit_player_1', 'warrior', 'Royal Guard', 'player_1', playerStartTileId, {
            attack: GAME_CONFIG.UNITS.WARRIOR.ATTACK,
            defense: GAME_CONFIG.UNITS.WARRIOR.DEFENSE,
            movement: GAME_CONFIG.UNITS.WARRIOR.MOVEMENT,
            range: GAME_CONFIG.UNITS.WARRIOR.RANGE,
            health: GAME_CONFIG.UNITS.WARRIOR.HEALTH,
        }),
        createUnit('unit_player_2', 'scout', 'Scout', 'player_1', findAdjacentLandTile(tiles, playerStartCoord) || playerStartTileId, {
            attack: 3,
            defense: 1,
            movement: 4,
            range: 1,
            health: 30,
        }),
        createUnit('unit_player_3', 'settler', 'Settler', 'player_1', findAdjacentLandTile(tiles, playerStartCoord, [playerStartTileId]) || playerStartTileId, {
            attack: 0,
            defense: 0,
            movement: 2,
            range: 0,
            health: 10,
        }),
    ];

    playerUnits.forEach(u => { units[u.id] = u; });

    // === AI OPPONENTS SETUP ===
    const numAI = Math.min(config.numAIOpponents, AI_FACTIONS.length);
    for (let i = 0; i < numAI; i++) {
        const faction = AI_FACTIONS[i];
        const aiStart = findStartingLocation(tiles, startingLocations, minStartDistance);

        if (!aiStart) {
            console.warn(`Could not find starting location for AI ${faction.name}`);
            continue;
        }

        startingLocations.push(aiStart);
        const aiStartTileId = getHexId(aiStart);

        // AI capital
        const aiCapital = createCity(`city_${faction.id}_1`, CITY_NAMES.ai[i][0], faction.id, aiStartTileId, true);
        cities[aiCapital.id] = aiCapital;
        tiles[aiStartTileId].cityId = aiCapital.id;

        // AI starting units
        const aiWarrior = createUnit(`unit_${faction.id}_1`, 'warrior', `${faction.name} Warrior`, faction.id, aiStartTileId, {
            attack: GAME_CONFIG.UNITS.WARRIOR.ATTACK,
            defense: GAME_CONFIG.UNITS.WARRIOR.DEFENSE,
            movement: GAME_CONFIG.UNITS.WARRIOR.MOVEMENT,
            range: GAME_CONFIG.UNITS.WARRIOR.RANGE,
            health: GAME_CONFIG.UNITS.WARRIOR.HEALTH,
        });
        units[aiWarrior.id] = aiWarrior;

        const aiScout = createUnit(`unit_${faction.id}_2`, 'scout', `${faction.name} Scout`, faction.id,
            findAdjacentLandTile(tiles, aiStart) || aiStartTileId, {
            attack: 3,
            defense: 1,
            movement: 4,
            range: 1,
            health: 30,
        });
        units[aiScout.id] = aiScout;

        aiFactions.push({
            id: faction.id,
            name: faction.name,
            color: faction.color,
            personality: faction.personality,
            capitalId: aiCapital.id,
        });
    }

    // === CITY STATES ===
    const cityStates: GeneratedWorld['cityStates'] = {};
    const cityStateTypes: Array<'militaristic' | 'scientific' | 'mercantile' | 'cultural'> =
        ['militaristic', 'scientific', 'mercantile', 'cultural'];
    const cityStateNames = ['Monaco', 'Singapore', 'Vatican', 'Athens', 'Zurich', 'Sparta'];

    const numCityStates = Math.min(3, Math.floor(numAI / 2) + 1);
    for (let i = 0; i < numCityStates; i++) {
        const csStart = findStartingLocation(tiles, startingLocations, Math.floor(minStartDistance * 0.7));
        if (!csStart) continue;

        startingLocations.push(csStart);
        const csId = `citystate_${i}`;
        const csTileId = getHexId(csStart);

        cityStates[csId] = {
            id: csId,
            name: cityStateNames[i % cityStateNames.length],
            tileId: csTileId,
            type: cityStateTypes[i % cityStateTypes.length],
            influence: {},
            bonusActive: {},
        };

        // Mark tile as city state
        tiles[csTileId].cityId = csId;
    }

    // === BARBARIAN CAMPS ===
    const barbarianCamps: string[] = [];
    const numCamps = Math.floor(mapRadius / 5);

    for (let i = 0; i < numCamps; i++) {
        const campLocation = findStartingLocation(tiles, startingLocations, 4);
        if (campLocation) {
            const campTileId = getHexId(campLocation);
            barbarianCamps.push(campTileId);
            tiles[campTileId].hasRuins = true; // Reuse ruins marker for camps visually
            startingLocations.push(campLocation);

            // Spawn initial barbarian
            const barbarian = createUnit(`unit_barb_${i}`, 'warrior', 'Barbarian Raider', 'barbarians', campTileId, {
                attack: 4,
                defense: 2,
                movement: 2,
                range: 1,
                health: 40,
            });
            units[barbarian.id] = barbarian;
        }
    }

    return {
        tiles,
        cities,
        units,
        aiFactions,
        cityStates,
        barbarianCamps,
    };
}

/**
 * Reveal tiles around a center point
 */
function revealAreaAroundTile(tiles: Record<string, HexTile>, center: HexCoordinate, radius: number): void {
    Object.values(tiles).forEach(tile => {
        if (hexDistance(tile.coordinates, center) <= radius) {
            tile.isVisible = true;
            tile.isExplored = true;
        }
    });
}

/**
 * Find an adjacent land tile to spawn units on
 */
function findAdjacentLandTile(
    tiles: Record<string, HexTile>,
    center: HexCoordinate,
    excludeTileIds: string[] = []
): string | null {
    const neighbors = getNeighbors(center);

    for (const neighbor of neighbors) {
        const neighborId = getHexId(neighbor);
        const tile = tiles[neighborId];

        if (tile &&
            tile.terrain.type !== 'water' &&
            tile.terrain.type !== 'mountain' &&
            !excludeTileIds.includes(neighborId)) {
            return neighborId;
        }
    }

    return null;
}

export default { generateWorld };
