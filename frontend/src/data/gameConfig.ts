export const GAME_CONFIG = {
    MAP: {
        DEFAULT_RADIUS: 15,
        HEX_SIZE: 60,
    },
    ECONOMY: {
        BASE_GOLD_INCOME: 10,
        BASE_MANA_INCOME: 5,
        BASE_FOOD_INCOME: 5,
        BASE_PROD_INCOME: 5,
        BASE_SCIENCE_INCOME: 5,
        CITY_GOLD_MULTIPLIER: 2,
        CITY_FOOD_MULTIPLIER: 3,
        CITY_PROD_MULTIPLIER: 3,
        CITY_SCIENCE_MULTIPLIER: 2,
    },
    HAPPINESS: {
        INITIAL_HAPPINESS: 10,
        COST_PER_POPULATION: 1,
        HAPPY_THRESHOLD: 5,
        UNHAPPY_THRESHOLD: -5,
        BONUS_MULTIPLIER: 1.2, // 20% bonus if happy
        PENALTY_MULTIPLIER: 0.75, // 25% penalty if unhappy
    },
    MAINTENANCE: {
        BUILDING_COST_PER_LEVEL: 1, // Gold per turn per building level
        UNIT_COST_FACTOR: 0.5,      // Gold per turn: cost * 0.5 (placeholder) or flat? Let's do flat for now
        BASE_UNIT_COST: 2,
    },
    CORRUPTION: {
        START_CITY_COUNT: 3, // Corruption starts after 3rd city
        GOLD_PENALTY_PER_EXTRA_CITY: 0.1, // 10% gold loss per city over limit
    },
    GOLDEN_AGE: {
        THRESHOLD: 100, // Points needed
        DURATION: 10,   // Turns
        MULTIPLIER: 1.5, // 50% bonus to All Yields
        POINTS_PER_EXCESS_HAPPINESS: 1,
    },
    UNITS: {
        WARRIOR: {
            ATTACK: 5,
            DEFENSE: 2,
            MOVEMENT: 2,
            RANGE: 1,
            HEALTH: 50,
            COST: 50,
        },
        ARCHER: {
            ATTACK: 7,
            DEFENSE: 1,
            MOVEMENT: 2,
            RANGE: 3,
            HEALTH: 40,
            COST: 40,
        },
        HERO: {
            STARTING_ATTACK: 10,
            STARTING_DEFENSE: 5,
            STARTING_MOVEMENT: 3,
            STARTING_HEALTH: 100,
        }
    },
    PROMOTIONS: [
        { id: 'strength_1', name: 'Might I', description: '+2 Attack', effect: { attack: 2 } },
        { id: 'toughness_1', name: 'Iron Skin I', description: '+2 Defense', effect: { defense: 2 } },
        { id: 'scout_1', name: 'Pathfinder', description: '+1 Movement', effect: { movement: 1 } },
        { id: 'vitality_1', name: 'Vitality I', description: '+20 Max HP', effect: { maxHealth: 20 } },
    ]
} as const;
