/**
 * Exploration Rewards Service
 * Phase 4: World Interaction
 * 
 * Handles rewards from exploring ruins, tribal villages, and special locations
 */

import type { Unit } from '../types/game';

// Possible rewards from ruins
export type RuinRewardType = 'gold' | 'science' | 'culture' | 'unit' | 'map_reveal' | 'tech_boost' | 'heal';

export interface RuinReward {
    type: RuinRewardType;
    value: number;
    unitType?: string;
    message: string;
}

// Reward weights for ruins (higher = more common)
const RUIN_REWARD_WEIGHTS: Record<RuinRewardType, number> = {
    gold: 30,
    science: 25,
    culture: 15,
    unit: 10,
    map_reveal: 10,
    tech_boost: 5,
    heal: 5,
};

// Base values for rewards
const RUIN_REWARD_VALUES = {
    gold: { min: 25, max: 100 },
    science: { min: 15, max: 50 },
    culture: { min: 10, max: 30 },
    heal: { min: 20, max: 50 }, // HP healed
    tech_boost: { min: 20, max: 40 }, // Research points
    map_reveal: { min: 2, max: 4 }, // Tiles revealed
};

// Possible units from ruins
const RUIN_UNIT_TYPES = ['warrior', 'archer', 'scout'];

/**
 * Calculate a random reward from exploring ruins
 */
export function generateRuinReward(exploringUnit: Unit, turn: number): RuinReward {
    // Calculate total weight
    const totalWeight = Object.values(RUIN_REWARD_WEIGHTS).reduce((a, b) => a + b, 0);

    // Random selection
    let random = Math.random() * totalWeight;
    let selectedType: RuinRewardType = 'gold';

    for (const [type, weight] of Object.entries(RUIN_REWARD_WEIGHTS)) {
        random -= weight;
        if (random <= 0) {
            selectedType = type as RuinRewardType;
            break;
        }
    }

    // Generate value based on type
    let value = 0;
    let unitType: string | undefined;
    let message = '';

    switch (selectedType) {
        case 'gold':
            value = randomInRange(RUIN_REWARD_VALUES.gold.min, RUIN_REWARD_VALUES.gold.max);
            // Scale with turn (later discoveries are more valuable)
            value = Math.floor(value * (1 + turn * 0.02));
            message = `💰 Found ${value} gold in ancient ruins!`;
            break;

        case 'science':
            value = randomInRange(RUIN_REWARD_VALUES.science.min, RUIN_REWARD_VALUES.science.max);
            value = Math.floor(value * (1 + turn * 0.02));
            message = `📚 Discovered ancient knowledge! +${value} research points`;
            break;

        case 'culture':
            value = randomInRange(RUIN_REWARD_VALUES.culture.min, RUIN_REWARD_VALUES.culture.max);
            message = `🎭 Found cultural artifacts! +${value} culture`;
            break;

        case 'unit':
            unitType = RUIN_UNIT_TYPES[Math.floor(Math.random() * RUIN_UNIT_TYPES.length)];
            value = 1;
            message = `⚔️ Survivors join your cause! +1 ${unitType}`;
            break;

        case 'map_reveal':
            value = randomInRange(RUIN_REWARD_VALUES.map_reveal.min, RUIN_REWARD_VALUES.map_reveal.max);
            message = `🗺️ Found ancient maps! ${value} tiles revealed`;
            break;

        case 'tech_boost':
            value = randomInRange(RUIN_REWARD_VALUES.tech_boost.min, RUIN_REWARD_VALUES.tech_boost.max);
            value = Math.floor(value * (1 + turn * 0.03));
            message = `🔬 Ancient scrolls boost your research! +${value} research`;
            break;

        case 'heal':
            value = randomInRange(RUIN_REWARD_VALUES.heal.min, RUIN_REWARD_VALUES.heal.max);
            // Only if unit is damaged
            if (exploringUnit.stats.health < exploringUnit.stats.maxHealth) {
                message = `💊 Found healing supplies! ${exploringUnit.name} healed +${value} HP`;
            } else {
                // Convert to gold if not needed
                selectedType = 'gold';
                value = randomInRange(20, 50);
                message = `💰 Found supplies worth ${value} gold!`;
            }
            break;
    }

    return { type: selectedType, value, unitType, message };
}

/**
 * Apply ruin reward to game state
 * Returns actions to dispatch
 */
export interface RewardActions {
    goldDelta: number;
    scienceDelta: number;
    cultureDelta: number;
    healUnit?: { unitId: string; amount: number };
    spawnUnit?: { type: string; tileId: string; playerId: string };
    revealTiles?: string[];
}

export function applyRuinReward(
    reward: RuinReward,
    unit: Unit,
    tileId: string,
    getNeighborTiles: (tileId: string, radius: number) => string[]
): RewardActions {
    const actions: RewardActions = {
        goldDelta: 0,
        scienceDelta: 0,
        cultureDelta: 0,
    };

    switch (reward.type) {
        case 'gold':
            actions.goldDelta = reward.value;
            break;

        case 'science':
        case 'tech_boost':
            actions.scienceDelta = reward.value;
            break;

        case 'culture':
            actions.cultureDelta = reward.value;
            break;

        case 'heal':
            actions.healUnit = { unitId: unit.id, amount: reward.value };
            break;

        case 'unit':
            if (reward.unitType) {
                actions.spawnUnit = {
                    type: reward.unitType,
                    tileId,
                    playerId: unit.playerId,
                };
            }
            break;

        case 'map_reveal':
            actions.revealTiles = getNeighborTiles(tileId, reward.value);
            break;
    }

    return actions;
}

// Utility function
function randomInRange(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Resource Collection System
 * Tracks which resources are available based on city borders and improvements
 */

export type StrategicResource = 'iron' | 'horses' | 'mithril';
export type LuxuryResource = 'gold_ore' | 'gems' | 'silk' | 'spices';

export interface ResourceBonus {
    // Strategic resources enable unit types
    enablesUnits: string[];
    // Luxury resources provide happiness
    happiness: number;
    // Trade value
    tradeValue: number;
}

export const STRATEGIC_RESOURCE_BONUSES: Record<StrategicResource, ResourceBonus> = {
    iron: {
        enablesUnits: ['knight', 'crossbowman'],
        happiness: 0,
        tradeValue: 50,
    },
    horses: {
        enablesUnits: ['knight', 'scout'],
        happiness: 0,
        tradeValue: 40,
    },
    mithril: {
        enablesUnits: ['griffin_rider'], // Rare fantasy resource
        happiness: 1,
        tradeValue: 100,
    },
};

export const LUXURY_RESOURCE_BONUSES: Record<LuxuryResource, ResourceBonus> = {
    gold_ore: {
        enablesUnits: [],
        happiness: 2,
        tradeValue: 60,
    },
    gems: {
        enablesUnits: [],
        happiness: 3,
        tradeValue: 80,
    },
    silk: {
        enablesUnits: [],
        happiness: 2,
        tradeValue: 50,
    },
    spices: {
        enablesUnits: [],
        happiness: 2,
        tradeValue: 45,
    },
};

/**
 * Check if a resource tile is being harvested
 * A resource is harvested if:
 * 1. It's within a city's borders
 * 2. It has an appropriate improvement (mine for strategic, plantation for luxury)
 */
export function isResourceHarvested(
    tileId: string,
    cityBorders: string[],
    tileImprovement?: string
): boolean {
    // Must be within city borders
    if (!cityBorders.includes(tileId)) {
        return false;
    }

    // Must have improvement to activate
    // For now, any improvement activates the resource
    return !!tileImprovement;
}

/**
 * Calculate total resource bonuses for a player
 */
export interface PlayerResourceBonuses {
    strategicResources: StrategicResource[];
    luxuryResources: LuxuryResource[];
    totalHappiness: number;
    enabledUnits: string[];
}

export function calculateResourceBonuses(
    harvestedStrategic: StrategicResource[],
    harvestedLuxury: LuxuryResource[]
): PlayerResourceBonuses {
    const result: PlayerResourceBonuses = {
        strategicResources: harvestedStrategic,
        luxuryResources: harvestedLuxury,
        totalHappiness: 0,
        enabledUnits: [],
    };

    // Calculate strategic bonuses
    harvestedStrategic.forEach(resource => {
        const bonus = STRATEGIC_RESOURCE_BONUSES[resource];
        result.enabledUnits.push(...bonus.enablesUnits);
        result.totalHappiness += bonus.happiness;
    });

    // Calculate luxury bonuses (first copy only for happiness)
    const uniqueLuxuries = new Set(harvestedLuxury);
    uniqueLuxuries.forEach(resource => {
        const bonus = LUXURY_RESOURCE_BONUSES[resource];
        result.totalHappiness += bonus.happiness;
    });

    // Remove duplicates from enabled units
    result.enabledUnits = [...new Set(result.enabledUnits)];

    return result;
}
