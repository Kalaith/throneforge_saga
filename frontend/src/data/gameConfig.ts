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
    }
} as const;
