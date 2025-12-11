import type { Unit } from '../types/game';
import { GAME_CONFIG } from '../data/gameConfig';

/**
 * Creates a new unit instance with default stats based on its type.
 * 
 * @param unitType The type of unit to create (e.g., 'warrior', 'settler')
 * @param tileId The tile ID where the unit will spawn
 * @param playerId The owner of the unit
 * @returns The created Unit object or null if type is invalid
 */
export function createUnit(unitType: string, tileId: string, playerId: string): Unit | null {
    const configKey = unitType.toUpperCase() as keyof typeof GAME_CONFIG.UNITS;
    const config = GAME_CONFIG.UNITS[configKey];

    if (!config) return null;

    // Handle different config structures (e.g. Hero uses STARTING_MOVEMENT)
    const movement = (config as any).MOVEMENT || (config as any).STARTING_MOVEMENT || 2;
    const attack = (config as any).ATTACK || (config as any).STARTING_ATTACK || 0;
    const defense = (config as any).DEFENSE || (config as any).STARTING_DEFENSE || 0;
    const range = (config as any).RANGE || 1;
    const health = (config as any).HEALTH || (config as any).STARTING_HEALTH || 10;

    const baseUnit: Unit = {
        id: `${unitType}_${playerId}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        type: unitType as Unit['type'],
        name: unitType.charAt(0).toUpperCase() + unitType.slice(1).replace('_', ' '),
        playerId,
        tileId,
        level: 1,
        experience: 0,
        movesLeft: movement,
        stats: {
            attack: attack,
            defense: defense,
            movement: movement,
            range: range,
            health: health,
            maxHealth: health,
        },
        stance: 'normal',
        isAutoExploring: false,
        morale: 100,
    };

    return baseUnit;
}
