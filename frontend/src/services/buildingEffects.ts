/**
 * Building Effects Service
 * Implements Phase 3: Economy & Progression
 * 
 * Provides bonuses based on buildings in cities
 */

import type { City } from '../types/game';

// Building definitions with their effects
export const BUILDING_DEFINITIONS: Record<string, {
    name: string;
    cost: number;
    maintenance: number;
    effects: {
        gold?: number;
        science?: number;
        production?: number;
        food?: number;
        culture?: number;
        happiness?: number;
        // Percentage bonuses
        goldPercent?: number;
        sciencePercent?: number;
        productionPercent?: number;
        // Special effects
        xpBonus?: number;
        defenseBonus?: number;
        specialistSlots?: number;
        specialistType?: string;
    };
    requiredTech?: string;
    description: string;
}> = {
    // Basic Buildings
    granary: {
        name: 'Granary',
        cost: 60,
        maintenance: 1,
        effects: {
            food: 2,
        },
        description: '+2 Food per turn',
    },
    barracks: {
        name: 'Barracks',
        cost: 80,
        maintenance: 1,
        effects: {
            xpBonus: 15,
        },
        requiredTech: 'basic_warfare',
        description: 'New units start with +15 XP',
    },
    market: {
        name: 'Market',
        cost: 100,
        maintenance: 2,
        effects: {
            gold: 4,
            goldPercent: 25,
            specialistSlots: 1,
            specialistType: 'merchant',
        },
        requiredTech: 'trading',
        description: '+4 Gold, +25% Gold, +1 Merchant slot',
    },
    library: {
        name: 'Library',
        cost: 100,
        maintenance: 2,
        effects: {
            science: 3,
            sciencePercent: 25,
            specialistSlots: 1,
            specialistType: 'scientist',
        },
        requiredTech: 'writing',
        description: '+3 Science, +25% Science, +1 Scientist slot',
    },
    monument: {
        name: 'Monument',
        cost: 40,
        maintenance: 0,
        effects: {
            culture: 2,
        },
        description: '+2 Culture per turn',
    },
    shrine: {
        name: 'Shrine',
        cost: 50,
        maintenance: 1,
        effects: {
            happiness: 1,
        },
        description: '+1 Happiness',
    },
    temple: {
        name: 'Temple',
        cost: 80,
        maintenance: 2,
        effects: {
            happiness: 2,
            culture: 2,
        },
        requiredTech: 'mysticism',
        description: '+2 Happiness, +2 Culture',
    },
    forge: {
        name: 'Forge',
        cost: 120,
        maintenance: 2,
        effects: {
            production: 3,
            productionPercent: 15,
        },
        requiredTech: 'metal_working',
        description: '+3 Production, +15% Production',
    },
    workshop: {
        name: 'Workshop',
        cost: 100,
        maintenance: 2,
        effects: {
            production: 2,
        },
        description: '+2 Production per turn',
    },
    walls: {
        name: 'Walls',
        cost: 100,
        maintenance: 1,
        effects: {
            defenseBonus: 5,
        },
        description: '+5 City Defense',
    },
    castle: {
        name: 'Castle',
        cost: 200,
        maintenance: 3,
        effects: {
            defenseBonus: 10,
        },
        requiredTech: 'architecture',
        description: '+10 City Defense',
    },
    // Advanced Buildings
    university: {
        name: 'University',
        cost: 160,
        maintenance: 3,
        effects: {
            science: 5,
            sciencePercent: 50,
            specialistSlots: 2,
            specialistType: 'scientist',
        },
        requiredTech: 'education',
        description: '+5 Science, +50% Science, +2 Scientist slots',
    },
    bank: {
        name: 'Bank',
        cost: 160,
        maintenance: 3,
        effects: {
            gold: 6,
            goldPercent: 50,
        },
        requiredTech: 'banking',
        description: '+6 Gold, +50% Gold',
    },
    theater: {
        name: 'Theater',
        cost: 120,
        maintenance: 2,
        effects: {
            culture: 4,
            happiness: 2,
        },
        requiredTech: 'drama',
        description: '+4 Culture, +2 Happiness',
    },
    aqueduct: {
        name: 'Aqueduct',
        cost: 100,
        maintenance: 1,
        effects: {
            food: 3,
        },
        requiredTech: 'engineering',
        description: '+3 Food, enables city growth past size 6',
    },
    hospital: {
        name: 'Hospital',
        cost: 180,
        maintenance: 3,
        effects: {
            food: 2,
        },
        requiredTech: 'medicine',
        description: '+2 Food, enables city growth past size 12',
    },
    palace: {
        name: 'Palace',
        cost: 0,
        maintenance: 0,
        effects: {
            happiness: 3,
            culture: 3,
            gold: 3,
        },
        description: 'Capital building. +3 Happiness, +3 Culture, +3 Gold',
    },
};

// Calculate total building bonuses for a city
export function getCityBuildingBonuses(city: City): {
    gold: number;
    science: number;
    production: number;
    food: number;
    culture: number;
    happiness: number;
    goldPercent: number;
    sciencePercent: number;
    productionPercent: number;
    xpBonus: number;
    defenseBonus: number;
} {
    const bonuses = {
        gold: 0,
        science: 0,
        production: 0,
        food: 0,
        culture: 0,
        happiness: 0,
        goldPercent: 0,
        sciencePercent: 0,
        productionPercent: 0,
        xpBonus: 0,
        defenseBonus: 0,
    };

    city.buildings.forEach(building => {
        const def = BUILDING_DEFINITIONS[building.type];
        if (!def) return;

        const effects = def.effects;
        const levelMultiplier = building.level || 1;

        bonuses.gold += (effects.gold || 0) * levelMultiplier;
        bonuses.science += (effects.science || 0) * levelMultiplier;
        bonuses.production += (effects.production || 0) * levelMultiplier;
        bonuses.food += (effects.food || 0) * levelMultiplier;
        bonuses.culture += (effects.culture || 0) * levelMultiplier;
        bonuses.happiness += (effects.happiness || 0) * levelMultiplier;
        bonuses.goldPercent += effects.goldPercent || 0;
        bonuses.sciencePercent += effects.sciencePercent || 0;
        bonuses.productionPercent += effects.productionPercent || 0;
        bonuses.xpBonus += effects.xpBonus || 0;
        bonuses.defenseBonus += effects.defenseBonus || 0;
    });

    return bonuses;
}

// Get all bonuses aggregated from all cities
export function getTotalBuildingBonuses(cities: Record<string, City>): ReturnType<typeof getCityBuildingBonuses> {
    const total = {
        gold: 0,
        science: 0,
        production: 0,
        food: 0,
        culture: 0,
        happiness: 0,
        goldPercent: 0,
        sciencePercent: 0,
        productionPercent: 0,
        xpBonus: 0,
        defenseBonus: 0,
    };

    Object.values(cities)
        .filter(c => c.playerId === 'player_1')
        .forEach(city => {
            const bonuses = getCityBuildingBonuses(city);
            total.gold += bonuses.gold;
            total.science += bonuses.science;
            total.production += bonuses.production;
            total.food += bonuses.food;
            total.culture += bonuses.culture;
            total.happiness += bonuses.happiness;
            // Percentages are averaged across cities
            total.goldPercent = Math.max(total.goldPercent, bonuses.goldPercent);
            total.sciencePercent = Math.max(total.sciencePercent, bonuses.sciencePercent);
            total.productionPercent = Math.max(total.productionPercent, bonuses.productionPercent);
            total.xpBonus = Math.max(total.xpBonus, bonuses.xpBonus);
        });

    return total;
}

// Get available buildings for a city based on tech
export function getAvailableBuildings(
    city: City,
    researchedTechIds: string[]
): Array<{ id: string; definition: typeof BUILDING_DEFINITIONS[string]; canBuild: boolean; reason?: string }> {
    const existingBuildingTypes = new Set<string>(city.buildings.map(b => b.type));

    return Object.entries(BUILDING_DEFINITIONS).map(([id, def]) => {
        // Check if already built
        if (existingBuildingTypes.has(id)) {
            return { id, definition: def, canBuild: false, reason: 'Already built' };
        }

        // Check tech requirement
        if (def.requiredTech && !researchedTechIds.includes(def.requiredTech)) {
            return { id, definition: def, canBuild: false, reason: `Requires: ${def.requiredTech}` };
        }

        // Check special cases
        if (id === 'palace') {
            return { id, definition: def, canBuild: false, reason: 'Capital only' };
        }

        return { id, definition: def, canBuild: true };
    });
}

// Population Growth Calculations
export const POPULATION_GROWTH = {
    BASE_FOOD_REQUIRED: 15, // Base food for first pop
    FOOD_PER_LEVEL: 8,      // Additional food per pop level
    STARVATION_THRESHOLD: -5, // Lose pop if food goes below this
    MAX_POPULATION_BASE: 6,   // Max pop without aqueduct
    MAX_POPULATION_AQUEDUCT: 12, // Max pop with aqueduct
    MAX_POPULATION_HOSPITAL: 20, // Max pop with hospital
};

// Calculate food required for next population
export function getFoodForNextPop(currentPop: number): number {
    return POPULATION_GROWTH.BASE_FOOD_REQUIRED + (currentPop * POPULATION_GROWTH.FOOD_PER_LEVEL);
}

// Get max population based on buildings
export function getMaxPopulation(city: City): number {
    const hasHospital = city.buildings.some(b => b.type === 'hospital');
    const hasAqueduct = city.buildings.some(b => b.type === 'aqueduct');

    if (hasHospital) return POPULATION_GROWTH.MAX_POPULATION_HOSPITAL;
    if (hasAqueduct) return POPULATION_GROWTH.MAX_POPULATION_AQUEDUCT;
    return POPULATION_GROWTH.MAX_POPULATION_BASE;
}

// Process population growth for a city
export interface PopulationGrowthResult {
    foodSurplus: number;
    newPopulation: number;
    grewThisTurn: boolean;
    starvedThisTurn: boolean;
}

export function processPopulationGrowth(
    city: City,
    foodIncome: number,
    currentFoodStockpile: number
): PopulationGrowthResult {
    const foodRequired = getFoodForNextPop(city.population);
    const maxPop = getMaxPopulation(city);
    const newFoodStockpile = currentFoodStockpile + foodIncome;

    let result: PopulationGrowthResult = {
        foodSurplus: newFoodStockpile,
        newPopulation: city.population,
        grewThisTurn: false,
        starvedThisTurn: false,
    };

    // Check for starvation
    if (newFoodStockpile < POPULATION_GROWTH.STARVATION_THRESHOLD) {
        result.newPopulation = Math.max(1, city.population - 1);
        result.foodSurplus = 0;
        result.starvedThisTurn = true;
        return result;
    }

    // Check for growth
    if (newFoodStockpile >= foodRequired && city.population < maxPop) {
        result.newPopulation = city.population + 1;
        result.foodSurplus = newFoodStockpile - foodRequired;
        result.grewThisTurn = true;
        return result;
    }

    // Cap food surplus (prevent excessive hoarding)
    result.foodSurplus = Math.min(newFoodStockpile, foodRequired * 2);

    return result;
}
