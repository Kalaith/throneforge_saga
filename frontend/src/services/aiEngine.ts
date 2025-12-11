/**
 * AI Engine Service
 * Handles decision-making for AI factions each turn:
 * - Unit movement and combat
 * - City production priorities
 * - Expansion decisions
 * - Basic diplomacy responses
 */

import { type Unit, type City, type HexTile, type HexCoordinate } from '../types/game';
import { getHexId, hexDistance, getNeighbors } from '../utils/hexUtils';


export interface AIFaction {
    id: string;
    name: string;
    color: string;
    personality: 'aggressive' | 'scientific' | 'diplomatic' | 'expansionist';
    capitalId: string;
}

export interface AIDecision {
    type: 'move' | 'attack' | 'build' | 'train' | 'found_city';
    unitId?: string;
    targetTileId?: string;
    targetUnitId?: string;
    cityId?: string;
    itemId?: string;
}

/**
 * Process a single AI faction's turn
 */
export function processAITurn(
    faction: AIFaction,
    units: Record<string, Unit>,
    cities: Record<string, City>,
    tiles: Record<string, HexTile>,
    playerIds: string[]
): AIDecision[] {
    const decisions: AIDecision[] = [];

    // Get faction's units and cities
    const factionUnits = Object.values(units).filter(u => u.playerId === faction.id);
    const factionCities = Object.values(cities).filter(c => c.playerId === faction.id);

    // Process each unit
    factionUnits.forEach(unit => {
        if (unit.movesLeft <= 0) return;

        const unitDecisions = processAIUnit(unit, faction, units, cities, tiles, playerIds);
        decisions.push(...unitDecisions);
    });

    // Process city production
    factionCities.forEach(city => {
        if (city.productionQueue.length === 0) {
            const productionDecision = decideCityProduction(city, faction, factionUnits, factionCities);
            if (productionDecision) {
                decisions.push(productionDecision);
            }
        }
    });

    return decisions;
}

/**
 * Process a single AI unit's decision
 */
function processAIUnit(
    unit: Unit,
    faction: AIFaction,
    allUnits: Record<string, Unit>,
    cities: Record<string, City>,
    tiles: Record<string, HexTile>,
    playerIds: string[]
): AIDecision[] {
    const decisions: AIDecision[] = [];
    const currentTile = tiles[unit.tileId];
    if (!currentTile) return decisions;

    // Settlers: Try to found cities
    if (unit.type === 'settler') {
        const foundDecision = tryFoundCity(unit, tiles, cities);
        if (foundDecision) {
            decisions.push(foundDecision);
            return decisions;
        }

        // Move toward a good settling spot
        const settleMoveDecision = moveTowardSettlingSpot(unit, tiles, cities);
        if (settleMoveDecision) {
            decisions.push(settleMoveDecision);
        }
        return decisions;
    }

    // Combat units: Find enemies to attack
    const enemyUnits = Object.values(allUnits).filter(u =>
        playerIds.includes(u.playerId) || u.playerId === 'barbarians'
    );

    const nearbyEnemies = enemyUnits.filter(enemy => {
        const enemyTile = tiles[enemy.tileId];
        if (!enemyTile) return false;
        return hexDistance(currentTile.coordinates, enemyTile.coordinates) <= 3;
    });

    // Aggressive personality: Attack!
    if (faction.personality === 'aggressive' && nearbyEnemies.length > 0) {
        const target = nearbyEnemies[0];
        const targetTile = tiles[target.tileId];

        // If adjacent, attack
        if (hexDistance(currentTile.coordinates, targetTile.coordinates) === 1) {
            decisions.push({
                type: 'attack',
                unitId: unit.id,
                targetUnitId: target.id,
            });
            return decisions;
        }

        // Move toward enemy
        const moveToward = findPathToward(unit, targetTile.coordinates, tiles, allUnits);
        if (moveToward) {
            decisions.push({
                type: 'move',
                unitId: unit.id,
                targetTileId: moveToward,
            });
        }
        return decisions;
    }

    // Scout: Explore the map
    if (unit.type === 'scout') {
        const exploreDecision = moveTowardUnexplored(unit, tiles);
        if (exploreDecision) {
            decisions.push(exploreDecision);
        }
        return decisions;
    }

    // Default: Patrol around capital
    const capital = Object.values(cities).find(c => c.id === faction.capitalId);
    if (capital) {
        const capitalTile = tiles[capital.tileId];
        if (capitalTile) {
            const distToCapital = hexDistance(currentTile.coordinates, capitalTile.coordinates);

            // If too far from capital, move back
            if (distToCapital > 5) {
                const moveBack = findPathToward(unit, capitalTile.coordinates, tiles, allUnits);
                if (moveBack) {
                    decisions.push({
                        type: 'move',
                        unitId: unit.id,
                        targetTileId: moveBack,
                    });
                }
            } else {
                // Random patrol movement
                const patrolMove = getRandomAdjacentMove(unit, tiles, allUnits);
                if (patrolMove) {
                    decisions.push({
                        type: 'move',
                        unitId: unit.id,
                        targetTileId: patrolMove,
                    });
                }
            }
        }
    }

    return decisions;
}

/**
 * Try to found a city at current location
 */
function tryFoundCity(
    settler: Unit,
    tiles: Record<string, HexTile>,
    cities: Record<string, City>
): AIDecision | null {
    const currentTile = tiles[settler.tileId];
    if (!currentTile) return null;

    // Check if location is valid for city
    if (currentTile.terrain.type === 'water' || currentTile.terrain.type === 'mountain') {
        return null;
    }

    // Check distance from existing cities
    const existingCities = Object.values(cities);
    const tooClose = existingCities.some(city => {
        const cityTile = tiles[city.tileId];
        if (!cityTile) return false;
        return hexDistance(currentTile.coordinates, cityTile.coordinates) < 4;
    });

    if (tooClose) return null;

    return {
        type: 'found_city',
        unitId: settler.id,
        targetTileId: settler.tileId,
    };
}

/**
 * Move settler toward a good settling spot
 */
function moveTowardSettlingSpot(
    settler: Unit,
    tiles: Record<string, HexTile>,
    cities: Record<string, City>
): AIDecision | null {
    const currentTile = tiles[settler.tileId];
    if (!currentTile) return null;

    // Find a tile that's good for settling (plains/forest, away from cities)
    const candidates: HexTile[] = [];
    const existingCities = Object.values(cities);

    Object.values(tiles).forEach(tile => {
        if (tile.terrain.type === 'water' || tile.terrain.type === 'mountain') return;
        if (!['plains', 'forest', 'desert'].includes(tile.terrain.type)) return;

        const tooCloseToCity = existingCities.some(city => {
            const cityTile = tiles[city.tileId];
            if (!cityTile) return false;
            return hexDistance(tile.coordinates, cityTile.coordinates) < 4;
        });

        if (!tooCloseToCity) {
            candidates.push(tile);
        }
    });

    if (candidates.length === 0) return null;

    // Find closest good spot
    candidates.sort((a, b) =>
        hexDistance(currentTile.coordinates, a.coordinates) -
        hexDistance(currentTile.coordinates, b.coordinates)
    );

    const target = candidates[0];
    const moveToward = findPathToward(settler, target.coordinates, tiles, {});

    if (moveToward) {
        return {
            type: 'move',
            unitId: settler.id,
            targetTileId: moveToward,
        };
    }

    return null;
}

/**
 * Move toward unexplored tiles
 */
function moveTowardUnexplored(
    unit: Unit,
    tiles: Record<string, HexTile>
): AIDecision | null {
    const currentTile = tiles[unit.tileId];
    if (!currentTile) return null;

    const neighbors = getNeighbors(currentTile.coordinates);

    for (const neighbor of neighbors) {
        const neighborId = getHexId(neighbor);
        const neighborTile = tiles[neighborId];

        if (neighborTile &&
            neighborTile.terrain.type !== 'water' &&
            neighborTile.terrain.type !== 'mountain' &&
            !neighborTile.isExplored) {
            return {
                type: 'move',
                unitId: unit.id,
                targetTileId: neighborId,
            };
        }
    }

    // Random move if no unexplored nearby
    const validMoves = neighbors.filter(n => {
        const t = tiles[getHexId(n)];
        return t && t.terrain.type !== 'water' && t.terrain.type !== 'mountain';
    });

    if (validMoves.length > 0) {
        const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        return {
            type: 'move',
            unitId: unit.id,
            targetTileId: getHexId(randomMove),
        };
    }

    return null;
}

/**
 * Find a path toward target (simple: just pick best adjacent tile)
 */
function findPathToward(
    unit: Unit,
    target: HexCoordinate,
    tiles: Record<string, HexTile>,
    allUnits: Record<string, Unit>
): string | null {
    const currentTile = tiles[unit.tileId];
    if (!currentTile) return null;

    const neighbors = getNeighbors(currentTile.coordinates);

    // Sort by distance to target
    const validMoves = neighbors
        .map(n => ({ coord: n, id: getHexId(n) }))
        .filter(({ id }) => {
            const t = tiles[id];
            if (!t) return false;
            if (t.terrain.type === 'water' || t.terrain.type === 'mountain') return false;
            // Don't move onto friendly units
            const unitOnTile = Object.values(allUnits).find(u => u.tileId === id && u.playerId === unit.playerId);
            return !unitOnTile;
        })
        .sort((a, b) => hexDistance(a.coord, target) - hexDistance(b.coord, target));

    if (validMoves.length > 0) {
        return validMoves[0].id;
    }

    return null;
}

/**
 * Get a random adjacent move
 */
function getRandomAdjacentMove(
    unit: Unit,
    tiles: Record<string, HexTile>,
    allUnits: Record<string, Unit>
): string | null {
    const currentTile = tiles[unit.tileId];
    if (!currentTile) return null;

    const neighbors = getNeighbors(currentTile.coordinates);

    const validMoves = neighbors
        .map(n => getHexId(n))
        .filter(id => {
            const t = tiles[id];
            if (!t) return false;
            if (t.terrain.type === 'water' || t.terrain.type === 'mountain') return false;
            const unitOnTile = Object.values(allUnits).find(u => u.tileId === id);
            return !unitOnTile;
        });

    if (validMoves.length > 0) {
        return validMoves[Math.floor(Math.random() * validMoves.length)];
    }

    return null;
}

/**
 * Decide what to build in a city
 */
function decideCityProduction(
    city: City,
    faction: AIFaction,
    factionUnits: Unit[],
    factionCities: City[]
): AIDecision | null {
    // Count unit types
    const warriors = factionUnits.filter(u => u.type === 'warrior').length;
    const settlers = factionUnits.filter(u => u.type === 'settler').length;
    const scouts = factionUnits.filter(u => u.type === 'scout').length;

    // Aggressive: More warriors
    if (faction.personality === 'aggressive') {
        if (warriors < 3) {
            return { type: 'train', cityId: city.id, itemId: 'warrior' };
        }
    }

    // Expansionist: Build settlers
    if (faction.personality === 'expansionist' && factionCities.length < 4) {
        if (settlers === 0 && city.population >= 3) {
            return { type: 'train', cityId: city.id, itemId: 'settler' };
        }
    }

    // Scientific: Build library first
    if (faction.personality === 'scientific') {
        const hasLibrary = city.buildings.some(b => b.type === 'library');
        if (!hasLibrary) {
            return { type: 'build', cityId: city.id, itemId: 'library' };
        }
    }

    // Default: Build a warrior if low on units, otherwise scout
    if (warriors < 2) {
        return { type: 'train', cityId: city.id, itemId: 'warrior' };
    }

    if (scouts < 1) {
        return { type: 'train', cityId: city.id, itemId: 'scout' };
    }

    // Build a market for economy
    const hasMarket = city.buildings.some(b => b.type === 'market');
    if (!hasMarket) {
        return { type: 'build', cityId: city.id, itemId: 'market' };
    }

    // Default: warrior
    return { type: 'train', cityId: city.id, itemId: 'warrior' };
}

/**
 * Process barbarian turns (simpler AI)
 */
export function processBarbarians(
    units: Record<string, Unit>,
    tiles: Record<string, HexTile>,
    playerIds: string[]
): AIDecision[] {
    const decisions: AIDecision[] = [];
    const barbarians = Object.values(units).filter(u => u.playerId === 'barbarians');

    barbarians.forEach(barb => {
        if (barb.movesLeft <= 0) return;

        const currentTile = tiles[barb.tileId];
        if (!currentTile) return;

        // Find nearby player units
        const playerUnits = Object.values(units).filter(u => playerIds.includes(u.playerId));
        const nearbyPlayers = playerUnits.filter(p => {
            const pTile = tiles[p.tileId];
            if (!pTile) return false;
            return hexDistance(currentTile.coordinates, pTile.coordinates) <= 4;
        });

        if (nearbyPlayers.length > 0) {
            const target = nearbyPlayers[0];
            const targetTile = tiles[target.tileId];

            // Attack if adjacent
            if (hexDistance(currentTile.coordinates, targetTile.coordinates) === 1) {
                decisions.push({
                    type: 'attack',
                    unitId: barb.id,
                    targetUnitId: target.id,
                });
                return;
            }

            // Move toward player
            const moveToward = findPathToward(barb, targetTile.coordinates, tiles, units);
            if (moveToward) {
                decisions.push({
                    type: 'move',
                    unitId: barb.id,
                    targetTileId: moveToward,
                });
            }
        } else {
            // Random patrol
            const randomMove = getRandomAdjacentMove(barb, tiles, units);
            if (randomMove) {
                decisions.push({
                    type: 'move',
                    unitId: barb.id,
                    targetTileId: randomMove,
                });
            }
        }
    });

    return decisions;
}

export default { processAITurn, processBarbarians };
