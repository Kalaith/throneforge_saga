export const GAME_CONFIG = {
    // Improvement #38: Map Sizes
    MAP: {
        DEFAULT_RADIUS: 15,
        HEX_SIZE: 60,
        SIZES: {
            tiny: { radius: 8, name: 'Tiny', recommended: '2 players' },
            small: { radius: 12, name: 'Small', recommended: '3-4 players' },
            standard: { radius: 15, name: 'Standard', recommended: '4-6 players' },
            large: { radius: 20, name: 'Large', recommended: '6-8 players' },
            huge: { radius: 30, name: 'Huge', recommended: '8+ players' },
            massive: { radius: 50, name: 'Massive (50x50+)', recommended: '10+ players' }
        },
        // Improvement #43: Navigable Oceans
        WATER_TYPES: {
            coastal: { movementCost: 2, allowsNaval: true, allowsLand: false },
            deepOcean: { movementCost: 3, allowsNaval: true, allowsLand: false, requiresOceanNavigation: true }
        },
        // Improvement #44: Chokepoints - Map generation settings
        CHOKEPOINT_SETTINGS: {
            minWidth: 2,          // Minimum tiles for a pass
            maxWidth: 4,          // Maximum tiles for a pass
            frequency: 0.15,      // 15% chance to generate chokepoint between regions
            mountainChainLength: 5 // Average length of mountain chains
        }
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
        },
        // Improvement #29: Unit Upgrades
        KNIGHT: {
            ATTACK: 10,
            DEFENSE: 5,
            MOVEMENT: 3,
            RANGE: 1,
            HEALTH: 80,
            COST: 120,
        },
        CROSSBOWMAN: {
            ATTACK: 12,
            DEFENSE: 2,
            MOVEMENT: 2,
            RANGE: 4,
            HEALTH: 50,
            COST: 100,
        },
        RANGER: {
            ATTACK: 8,
            DEFENSE: 3,
            MOVEMENT: 4,
            RANGE: 2,
            HEALTH: 45,
            COST: 80,
        }
    },
    // Improvement #29: Unit Upgrade Paths
    UNIT_UPGRADES: {
        warrior: { to: 'knight', cost: 70, requiredTech: 'archery' },
        archer: { to: 'crossbowman', cost: 60, requiredTech: 'archery' },
        scout: { to: 'ranger', cost: 50, requiredTech: 'basic_warfare' }
    } as Record<string, { to: string; cost: number; requiredTech: string }>,
    PROMOTIONS: [
        { id: 'strength_1', name: 'Might I', description: '+2 Attack', effect: { attack: 2 } },
        { id: 'toughness_1', name: 'Iron Skin I', description: '+2 Defense', effect: { defense: 2 } },
        { id: 'scout_1', name: 'Pathfinder', description: '+1 Movement', effect: { movement: 1 } },
        { id: 'vitality_1', name: 'Vitality I', description: '+20 Max HP', effect: { maxHealth: 20 } },
    ],

    // Improvement #7: World Wonders
    WONDERS: [
        {
            id: 'great_library',
            name: 'Great Library',
            cost: 400,
            effect: 'All cities +3 Science/turn',
            icon: '📚',
            bonusType: 'science',
            bonusValue: 3
        },
        {
            id: 'hanging_gardens',
            name: 'Hanging Gardens',
            cost: 350,
            effect: 'All cities +2 Food/turn, +10 Happiness',
            icon: '🌿',
            bonusType: 'food',
            bonusValue: 2
        },
        {
            id: 'colosseum',
            name: 'Grand Colosseum',
            cost: 300,
            effect: '+20 Global Happiness, +1 Happy per city',
            icon: '🏟️',
            bonusType: 'happiness',
            bonusValue: 20
        },
        {
            id: 'forbidden_palace',
            name: 'Forbidden Palace',
            cost: 500,
            effect: 'Halves Corruption costs',
            icon: '🏯',
            bonusType: 'corruption',
            bonusValue: 0.5
        },
        {
            id: 'oracle',
            name: 'The Oracle',
            cost: 250,
            effect: 'Free Technology unlock',
            icon: '🔮',
            bonusType: 'tech',
            bonusValue: 1
        }
    ],

    // Improvement #18: Support Units
    SUPPORT_UNITS: {
        HEALER: {
            ATTACK: 0,
            DEFENSE: 1,
            MOVEMENT: 2,
            RANGE: 2,
            HEALTH: 25,
            COST: 60,
            HEAL_AMOUNT: 15, // HP healed per turn to adjacent allies
            ABILITY: 'Heal adjacent allied units for 15 HP/turn'
        },
        BANNER_BEARER: {
            ATTACK: 2,
            DEFENSE: 2,
            MOVEMENT: 2,
            RANGE: 1,
            HEALTH: 40,
            COST: 70,
            MORALE_BOOST: 20, // % attack boost to nearby units
            ABILITY: '+20% attack to units within 2 tiles'
        },
        CATAPULT: {
            ATTACK: 15,
            DEFENSE: 0,
            MOVEMENT: 1,
            RANGE: 4,
            HEALTH: 30,
            COST: 100,
            SIEGE_BONUS: 50, // % bonus vs cities
            ABILITY: '+50% damage vs city walls'
        }
    },

    // Improvement #61: Tech Eras
    TECH_ERAS: [
        { id: 'ancient', name: 'Ancient Era', icon: '🏺', minTechs: 0 },
        { id: 'classical', name: 'Classical Era', icon: '⚔️', minTechs: 2 },
        { id: 'medieval', name: 'Medieval Era', icon: '🏰', minTechs: 4 },
        { id: 'renaissance', name: 'Renaissance Era', icon: '🎨', minTechs: 6 },
        { id: 'fantasy', name: 'Fantasy Era', icon: '✨', minTechs: 8 }
    ],

    // Improvement #78: Color Blind Modes
    COLOR_BLIND_PALETTES: {
        normal: {
            plains: '#84cc16',
            forest: '#047857',
            mountain: '#475569',
            water: '#3b82f6',
            desert: '#fcd34d',
            snow: '#f1f5f9'
        },
        deuteranopia: { // Red-green color blindness
            plains: '#ddd9a8',
            forest: '#917c20',
            mountain: '#475569',
            water: '#2563eb',
            desert: '#f59e0b',
            snow: '#f1f5f9'
        },
        protanopia: { // Red blindness
            plains: '#c7cb85',
            forest: '#7a7a00',
            mountain: '#475569',
            water: '#0ea5e9',
            desert: '#fbbf24',
            snow: '#f1f5f9'
        },
        tritanopia: { // Blue-yellow color blindness
            plains: '#fb7185',
            forest: '#be123c',
            mountain: '#475569',
            water: '#14b8a6',
            desert: '#a78bfa',
            snow: '#f1f5f9'
        }
    },

    // Improvement #28: Hero Skill Trees
    HERO_SKILL_TREES: {
        commander: {
            name: 'Commander',
            icon: '⚔️',
            skills: [
                { id: 'rally', name: 'Rally Cry', tier: 1, effect: '+10% attack to all adjacent units' },
                { id: 'tactics', name: 'Tactical Genius', tier: 1, effect: '+1 movement to army' },
                { id: 'inspire', name: 'Inspire', tier: 2, effect: '+20 morale to nearby units', requires: 'rally' },
                { id: 'siege_master', name: 'Siege Master', tier: 2, effect: '+50% siege damage', requires: 'tactics' },
                { id: 'warlord', name: 'Warlord', tier: 3, effect: 'Units deal +25% damage in your territory', requires: 'inspire' }
            ]
        },
        mage: {
            name: 'Mage',
            icon: '🔮',
            skills: [
                { id: 'fireball', name: 'Fireball', tier: 1, effect: 'Deal 15 damage to target unit' },
                { id: 'heal', name: 'Healing Light', tier: 1, effect: 'Heal adjacent ally for 20 HP' },
                { id: 'ice_storm', name: 'Ice Storm', tier: 2, effect: 'Freeze enemies for 1 turn', requires: 'fireball' },
                { id: 'barrier', name: 'Arcane Barrier', tier: 2, effect: '+5 defense to all units for 3 turns', requires: 'heal' },
                { id: 'meteor', name: 'Meteor Strike', tier: 3, effect: 'Deal 50 damage to area', requires: 'ice_storm' }
            ]
        },
        ranger: {
            name: 'Ranger',
            icon: '🏹',
            skills: [
                { id: 'track', name: 'Tracking', tier: 1, effect: 'Reveal enemy units within 3 tiles' },
                { id: 'ambush', name: 'Ambush', tier: 1, effect: '+50% damage when attacking from stealth' },
                { id: 'poison', name: 'Poison Arrow', tier: 2, effect: 'Target loses 5 HP/turn for 3 turns', requires: 'track' },
                { id: 'evasion', name: 'Evasion', tier: 2, effect: '25% chance to dodge attacks', requires: 'ambush' },
                { id: 'snipe', name: 'Snipe', tier: 3, effect: 'Instant kill units below 20% HP', requires: 'poison' }
            ]
        }
    },

    // Improvement #49: Spy System
    SPY_SYSTEM: {
        SPY_COST: 80,
        MISSIONS: [
            { id: 'steal_tech', name: 'Steal Technology', duration: 3, successRate: 60, reward: 'Random tech steal' },
            { id: 'sabotage', name: 'Sabotage Production', duration: 2, successRate: 70, reward: '-50% city production for 5 turns' },
            { id: 'scout', name: 'Gather Intelligence', duration: 1, successRate: 90, reward: 'Reveal city details' },
            { id: 'incite_revolt', name: 'Incite Revolt', duration: 5, successRate: 40, reward: '-20 happiness to target city' },
            { id: 'assassinate', name: 'Assassinate', duration: 4, successRate: 30, reward: 'Kill enemy hero in city' }
        ],
        DETECTION_BASE: 20, // Base % chance to be caught
        DETECTION_PER_SPY_LEVEL: -5 // Less likely with higher level spy
    },

    // Improvement #26: Naval Combat Units
    NAVAL_UNITS: {
        GALLEY: {
            ATTACK: 5,
            DEFENSE: 2,
            MOVEMENT: 3,
            RANGE: 1,
            HEALTH: 40,
            COST: 60,
            CARGO: 1, // Can carry 1 land unit
            ABILITY: 'Coastal movement only'
        },
        FRIGATE: {
            ATTACK: 12,
            DEFENSE: 4,
            MOVEMENT: 4,
            RANGE: 3,
            HEALTH: 60,
            COST: 120,
            CARGO: 2,
            ABILITY: 'Bombard coastal tiles'
        }
    },

    // Improvement #27: Aerial Units
    AERIAL_UNITS: {
        GRIFFIN_RIDER: {
            ATTACK: 10,
            DEFENSE: 3,
            MOVEMENT: 5,
            RANGE: 1,
            HEALTH: 50,
            COST: 150,
            ABILITY: 'Ignores terrain, can attack ground units'
        }
    },

    // Improvement #25: Siege Mechanics
    SIEGE: {
        WALL_LEVELS: [
            { level: 1, name: 'Wooden Walls', health: 50, cost: 100, defenseBonus: 2 },
            { level: 2, name: 'Stone Walls', health: 100, cost: 200, defenseBonus: 4 },
            { level: 3, name: 'Fortifications', health: 200, cost: 400, defenseBonus: 6 }
        ],
        SIEGE_DAMAGE_MULTIPLIER: 1.5, // Catapults do 50% more damage to walls
        GARRISON_PROTECTION: 0.5 // Garrison takes 50% less damage while walls exist
    },

    // Improvement #66: Future Tech
    FUTURE_TECH: {
        BASE_COST: 1000,
        COST_MULTIPLIER: 1.2, // Each future tech costs 20% more
        BONUSES: [
            { id: 'future_1', name: 'Advanced Warfare', effect: '+5% unit attack', repeatable: true },
            { id: 'future_2', name: 'Advanced Economy', effect: '+10 gold/turn', repeatable: true },
            { id: 'future_3', name: 'Advanced Science', effect: '+10% research speed', repeatable: true }
        ]
    },

    // Improvement #62: Tech Trading
    TECH_TRADING: {
        BASE_GOLD_VALUE: 100, // Base gold value of a technology
        ERA_MULTIPLIER: 1.5, // Each era increases tech value by 50%
        FRIENDSHIP_DISCOUNT: 0.2 // 20% discount with friendly nations
    },

    // Improvement #13: Vassal Cities
    VASSAL_SYSTEM: {
        INITIAL_AUTONOMY: 50, // 0-100, starts at 50%
        AUTONOMY_DECAY_PER_TURN: 1, // Gradually lose autonomy
        TRIBUTE_RATE: 0.25, // 25% of vassal income goes to overlord
        REVOLT_THRESHOLD: 80 // If autonomy reaches 80+, chance of revolt
    },

    // Improvement #14: City Defense Projects
    CITY_DEFENSES: [
        { id: 'spike_traps', name: 'Spike Traps', cost: 50, effect: '10 damage to first attacker per turn' },
        { id: 'oil_cauldrons', name: 'Boiling Oil', cost: 75, effect: '15 damage to siege units' },
        { id: 'watchtower', name: 'Watchtower', cost: 100, effect: '+2 sight range, reveal stealthed units' },
        { id: 'moat', name: 'Moat', cost: 150, effect: 'Enemy units -1 attack when besieging' },
        { id: 'artillery', name: 'Defensive Artillery', cost: 200, effect: 'Automatically attack nearest enemy for 10 damage' }
    ],

    // Improvement #15: Cultural Borders
    CULTURAL_BORDERS: {
        CULTURE_PER_TURN_BASE: 5,
        CULTURE_PER_POPULATION: 2,
        CULTURE_FROM_BUILDINGS: {
            monument: 2,
            temple: 3,
            theater: 5,
            amphitheater: 8
        },
        BORDER_EXPANSION_COST: 25, // Culture needed per additional tile
        BORDER_EXPANSION_MULTIPLIER: 1.5 // Cost multiplies per tile owned
    },

    // Improvement #64: Hidden Techs (Found in dungeons)
    HIDDEN_TECHS: [
        { id: 'ancient_smithing', name: 'Ancient Smithing', effect: '+20% weapon damage', rarity: 'rare' },
        { id: 'forgotten_magic', name: 'Forgotten Magic', effect: 'Unlock Arcane abilities', rarity: 'epic' },
        { id: 'dragon_lore', name: 'Dragon Lore', effect: 'Can tame Dragons', rarity: 'legendary' },
        { id: 'time_manipulation', name: 'Time Manipulation', effect: '+1 action per unit/turn', rarity: 'legendary' },
        { id: 'golem_crafting', name: 'Golem Crafting', effect: 'Build Golem units', rarity: 'epic' }
    ],

    // Improvement #67: Racial Techs (Unique trees for factions)
    RACIAL_TECHS: {
        human: [
            { id: 'diplomacy_mastery', name: 'Diplomatic Mastery', effect: '+25% reputation gain' },
            { id: 'trade_empire', name: 'Trade Empire', effect: '+50% trade route income' },
            { id: 'adaptability', name: 'Adaptability', effect: 'All terrain move cost -1' }
        ],
        elf: [
            { id: 'forest_stride', name: 'Forest Stride', effect: 'No move penalty in forests' },
            { id: 'arcane_mastery', name: 'Arcane Mastery', effect: '+50% mana regeneration' },
            { id: 'eternal_watch', name: 'Eternal Watch', effect: '+3 sight range for all units' }
        ],
        dwarf: [
            { id: 'master_smiths', name: 'Master Smiths', effect: '+25% production in cities' },
            { id: 'mountain_home', name: 'Mountain Home', effect: '+5 defense in mountain tiles' },
            { id: 'treasure_sense', name: 'Treasure Sense', effect: 'Reveal all strategic resources' }
        ],
        orc: [
            { id: 'blood_rage', name: 'Blood Rage', effect: '+30% damage when below 50% HP' },
            { id: 'fearsome', name: 'Fearsome Presence', effect: 'Enemy morale -20 near orc units' },
            { id: 'pillage_mastery', name: 'Pillage Mastery', effect: '+100% pillage gold' }
        ]
    },

    // Improvement #68: Blueprints (Item crafting recipes)
    BLUEPRINTS: [
        {
            id: 'flaming_sword', name: 'Flaming Sword', slot: 'weapon', rarity: 'rare',
            bonuses: { attack: 5 }, description: '+5 Attack, deals fire damage'
        },
        {
            id: 'mithril_armor', name: 'Mithril Armor', slot: 'armor', rarity: 'epic',
            bonuses: { defense: 8, health: 20 }, description: '+8 Defense, +20 HP'
        },
        {
            id: 'boots_of_speed', name: 'Boots of Speed', slot: 'accessory', rarity: 'uncommon',
            bonuses: { movement: 2 }, description: '+2 Movement'
        },
        {
            id: 'dragons_eye', name: "Dragon's Eye", slot: 'accessory', rarity: 'legendary',
            bonuses: { attack: 10, defense: 5 }, description: 'See through fog of war'
        },
        {
            id: 'shield_of_aegis', name: 'Shield of Aegis', slot: 'armor', rarity: 'legendary',
            bonuses: { defense: 15, health: 50 }, description: '50% chance to block attacks'
        }
    ],

    // Improvement #8: City Districts
    CITY_DISTRICTS: [
        {
            id: 'campus', name: 'Campus', type: 'science', yield: { science: 5 },
            requirement: 'library', description: 'Research district with universities'
        },
        {
            id: 'industrial_zone', name: 'Industrial Zone', type: 'production', yield: { production: 5 },
            requirement: 'mine', description: 'Manufacturing and workshops'
        },
        {
            id: 'commercial_hub', name: 'Commercial Hub', type: 'gold', yield: { gold: 5 },
            requirement: 'market', description: 'Trade and banking district'
        },
        {
            id: 'theater_square', name: 'Theater Square', type: 'culture', yield: { culture: 5 },
            requirement: 'amphitheater', description: 'Arts and entertainment district'
        },
        {
            id: 'holy_site', name: 'Holy Site', type: 'faith', yield: { faith: 5 },
            requirement: 'temple', description: 'Religious center'
        },
        {
            id: 'harbor', name: 'Harbor', type: 'gold', yield: { gold: 3, food: 2 },
            requirement: 'coastal', description: 'Coastal trade and fishing'
        },
        {
            id: 'encampment', name: 'Encampment', type: 'military', yield: { production: 2 },
            requirement: 'barracks', description: 'Military training grounds'
        }
    ],

    // Improvement #55: AI City Planning
    AI_CITY_PLANNING: {
        BUILD_PRIORITY: {
            // Priority multipliers for different situations (higher = build first)
            low_defense: { walls: 3.0, barracks: 2.0 },
            low_production: { mine: 2.5, industrial_zone: 2.0 },
            low_food: { farm: 3.0, granary: 2.0 },
            low_gold: { market: 2.5, commercial_hub: 2.0 },
            at_war: { barracks: 3.0, walls: 3.0 },
            peaceful: { library: 2.0, theater: 1.5 }
        },
        SETTLER_THRESHOLD: 5, // Population needed before considering settler
        OPTIMAL_CITY_DISTANCE: 5 // Preferred tiles between cities
    },

    // Improvement #56: AI Economy Cheats/Scaling (Difficulty Settings)
    DIFFICULTY_LEVELS: {
        settler: {
            name: 'Settler',
            aiGoldBonus: 0,
            aiProductionBonus: 0,
            aiCombatBonus: -20,
            playerYieldBonus: 25
        },
        chieftain: {
            name: 'Chieftain',
            aiGoldBonus: 0,
            aiProductionBonus: 0,
            aiCombatBonus: -10,
            playerYieldBonus: 10
        },
        warlord: {
            name: 'Warlord',
            aiGoldBonus: 0,
            aiProductionBonus: 0,
            aiCombatBonus: 0,
            playerYieldBonus: 0
        },
        prince: {
            name: 'Prince',
            aiGoldBonus: 25,
            aiProductionBonus: 25,
            aiCombatBonus: 10,
            playerYieldBonus: 0
        },
        king: {
            name: 'King',
            aiGoldBonus: 50,
            aiProductionBonus: 50,
            aiCombatBonus: 20,
            playerYieldBonus: 0
        },
        emperor: {
            name: 'Emperor',
            aiGoldBonus: 100,
            aiProductionBonus: 75,
            aiCombatBonus: 30,
            playerYieldBonus: 0
        },
        deity: {
            name: 'Deity',
            aiGoldBonus: 150,
            aiProductionBonus: 100,
            aiCombatBonus: 50,
            playerYieldBonus: -25
        }
    },

    // Improvement #70: Research Pacts
    RESEARCH_PACTS: {
        COST_PER_TURN: 10, // Gold cost per turn to maintain pact
        SCIENCE_BONUS: 15, // % bonus to research while pact is active
        MINIMUM_FRIENDSHIP: 50, // Reputation needed to propose
        DURATION: 30 // Turns
    },

    // Improvement #59: World Congress
    WORLD_CONGRESS: {
        UNLOCK_TURN: 100, // Turn when World Congress becomes available
        SESSION_FREQUENCY: 30, // Turns between sessions
        PROPOSALS: [
            { id: 'ban_luxury', name: 'Ban Luxury', effect: 'Selected luxury provides no happiness', votes: 3 },
            { id: 'world_fair', name: 'World Fair', effect: 'All nations gain culture bonus', votes: 2 },
            { id: 'embargo', name: 'Trade Embargo', effect: 'Block trade routes with target nation', votes: 4 },
            { id: 'world_peace', name: 'World Peace', effect: 'No declarations of war for 20 turns', votes: 5 },
            { id: 'science_funding', name: 'Science Funding', effect: '+25% science to all nations', votes: 3 },
            { id: 'heritage_sites', name: 'Heritage Sites', effect: 'Natural wonders provide double yield', votes: 2 }
        ],
        VOTES_PER_CITY: 1,
        VOTES_PER_WONDER: 2
    },

    // Improvement #60: Cultural Influence
    CULTURAL_INFLUENCE: {
        INFLUENCE_PER_TURN_BASE: 5,
        INFLUENCE_FROM_TOURISM: 0.5, // Per culture output
        INFLUENCE_FROM_TRADE: 10, // Per active trade route
        FLIP_THRESHOLD: 100, // Total influence needed to flip a city
        CONVERSION_RESISTANCE: {
            capital: 200, // Capitals are harder to flip
            holy_city: 150,
            normal: 100
        }
    },

    // Improvement #85: Tutorial/Onboarding
    TUTORIAL: {
        STEPS: [
            {
                id: 'welcome', title: 'Welcome to Throneforge Saga!',
                content: 'Build your empire, research technologies, and conquer the world!', trigger: 'game_start'
            },
            {
                id: 'move_unit', title: 'Moving Units',
                content: 'Click on a unit to select it, then click on a highlighted tile to move.', trigger: 'first_turn'
            },
            {
                id: 'build_city', title: 'Building Cities',
                content: 'Use a Settler unit to found new cities in strategic locations.', trigger: 'has_settler'
            },
            {
                id: 'research', title: 'Research',
                content: 'Open the Research panel to unlock new technologies and units.', trigger: 'turn_3'
            },
            {
                id: 'combat', title: 'Combat',
                content: 'When units are adjacent to enemies, attack by clicking the enemy tile.', trigger: 'enemy_nearby'
            },
            {
                id: 'diplomacy', title: 'Diplomacy',
                content: 'Meet other civilizations and form alliances or declare war.', trigger: 'meet_faction'
            }
        ]
    },

    // Improvement #96: Advanced Single Player Scenarios
    SCENARIOS: [
        {
            id: 'rise_of_empire',
            name: 'Rise of an Empire',
            description: 'Start with a single city and expand to dominate the continent.',
            victory: 'Control 10 cities',
            difficulty: 'Normal',
            specialRules: ['No alliances allowed']
        },
        {
            id: 'last_stand',
            name: 'The Last Stand',
            description: 'Defend your capital against waves of invaders.',
            victory: 'Survive 50 turns',
            difficulty: 'Hard',
            specialRules: ['Cannot build settlers', 'Enemy spawns every 5 turns']
        },
        {
            id: 'tech_race',
            name: 'The Tech Race',
            description: 'Be the first civilization to unlock Future Tech.',
            victory: 'Research Future Tech first',
            difficulty: 'Normal',
            specialRules: ['+50% research cost']
        },
        {
            id: 'economic_victory',
            name: 'Merchant Kingdom',
            description: 'Amass 10,000 gold through trade and commerce.',
            victory: 'Accumulate 10,000 gold',
            difficulty: 'Easy',
            specialRules: ['Trade routes yield +100%']
        }
    ],

    // Improvement #97: Modding Support
    MODDING: {
        ENABLED: true,
        CUSTOM_CONTENT_PATHS: {
            units: '/mods/units.json',
            buildings: '/mods/buildings.json',
            technologies: '/mods/technologies.json',
            factions: '/mods/factions.json'
        },
        ALLOWED_OVERRIDES: [
            'UNITS', 'PROMOTIONS', 'WONDERS', 'TECH_ERAS',
            'RACIAL_TECHS', 'BLUEPRINTS', 'SCENARIOS'
        ],
        VERSION: '1.0',
        SCHEMA_URL: '/mods/schema.json'
    },

    // Improvement #89, #90, #91: Audio System
    AUDIO: {
        ENABLED: true,
        MASTER_VOLUME: 0.7,
        SFX: {
            volume: 0.8,
            sounds: {
                ui_click: '/audio/sfx/click.mp3',
                ui_hover: '/audio/sfx/hover.mp3',
                unit_select: '/audio/sfx/select.mp3',
                unit_move: '/audio/sfx/march.mp3',
                attack_melee: '/audio/sfx/sword_clash.mp3',
                attack_ranged: '/audio/sfx/arrow_fire.mp3',
                attack_siege: '/audio/sfx/catapult.mp3',
                death: '/audio/sfx/death.mp3',
                victory: '/audio/sfx/victory_fanfare.mp3',
                defeat: '/audio/sfx/defeat.mp3',
                level_up: '/audio/sfx/level_up.mp3',
                build_complete: '/audio/sfx/construction.mp3',
                tech_discovered: '/audio/sfx/discovery.mp3',
                turn_start: '/audio/sfx/horn.mp3'
            }
        },
        MUSIC: {
            volume: 0.5,
            tracks: {
                menu: '/audio/music/main_theme.mp3',
                peace: '/audio/music/peaceful.mp3',
                war: '/audio/music/battle.mp3',
                victory: '/audio/music/triumph.mp3',
                defeat: '/audio/music/somber.mp3',
                wonder: '/audio/music/wonder_complete.mp3'
            },
            fadeTime: 2000 // ms to crossfade between tracks
        },
        AMBIENCE: {
            volume: 0.3,
            biomes: {
                forest: '/audio/ambience/forest_birds.mp3',
                mountain: '/audio/ambience/wind.mp3',
                water: '/audio/ambience/waves.mp3',
                desert: '/audio/ambience/desert_wind.mp3',
                snow: '/audio/ambience/blizzard.mp3',
                jungle: '/audio/ambience/jungle.mp3',
                swamp: '/audio/ambience/swamp.mp3'
            }
        }
    },

    // Improvement #83: Responsive Design
    RESPONSIVE: {
        BREAKPOINTS: {
            mobile: 480,
            tablet: 768,
            desktop: 1024,
            widescreen: 1440
        },
        TOUCH_SETTINGS: {
            tapDelay: 100,
            longPressDelay: 500,
            swipeThreshold: 50,
            pinchZoomEnabled: true
        },
        MOBILE_UI: {
            bottomNavEnabled: true,
            floatingActionButton: true,
            compactPanels: true,
            autoHideUI: true
        },
        TABLET_UI: {
            sidebarCollapsible: true,
            splitViewEnabled: true
        }
    }
} as const;
