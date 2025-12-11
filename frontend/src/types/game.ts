export interface HexCoordinate {
    q: number;
    r: number;
    s: number;
}

export interface TerrainType {
    // Improvement #36: Added jungle, tundra, swamp, volcanic biomes
    type: 'plains' | 'forest' | 'mountain' | 'water' | 'desert' | 'snow' | 'jungle' | 'tundra' | 'swamp' | 'volcanic';
    movementCost: number;
    defenseBonus: number;
}

export interface HexTile {
    id: string;
    coordinates: HexCoordinate;
    terrain: TerrainType;
    isVisible: boolean; // Fog of War
    isExplored: boolean;
    resource?: string;
    cityId?: string;
    unitId?: string;
    hasRiver?: boolean; // Improvement #31
    hasRoad?: boolean;  // Improvement #32
    luxuryResource?: 'gold_ore' | 'gems' | 'silk' | 'spices'; // Improvement #5
    strategicResource?: 'iron' | 'horses' | 'mithril'; // Improvement #8
    isNaturalWonder?: boolean; // Improvement #33
    wonderName?: string;       // Improvement #33
    wonderEffect?: string;
    hasRuins?: boolean; // Improvement #34
    ruinsExplored?: boolean; // Improvement #34
    // Improvement #40: Tile Improvements
    improvement?: 'farm' | 'mine' | 'lumber_mill' | 'pasture' | 'quarry';
    improvementOwner?: string; // player ID who built it
}
export interface GameConfig {
    mapSize: number; // Radius of the hex map
}

export interface PlayerResource {
    gold: number;
    mana: number;
    food: number;
    production: number;
    science: number;
}

export interface City {
    id: string;
    name: string;
    playerId: string;
    tileId: string; // Location
    population: number;
    buildings: Building[];
    productionQueue: string[]; // IDs of things being built
    currentProductionProgress: number;
    happiness: number; // Current happiness level
    amenities: number; // Amenities providing happiness
    // Phase 3: Population growth
    foodStockpile?: number;     // Accumulated food for next population
    // Improvement #25: Siege Mechanics
    wallsLevel?: number;       // 0 = no walls, 1-3 = wall levels
    wallsHealth?: number;      // Current wall HP
    maxWallsHealth?: number;   // Max wall HP based on level
    // Improvement #13: Vassal Cities
    isVassal?: boolean;        // Is this a puppet city?
    vassalOf?: string;         // Player ID who controls this vassal
    autonomyLevel?: number;    // 0-100, higher = more independent
    // Improvement #49: Spy Detection
    spyDetectionLevel?: number; // Counter-intelligence level
    // Improvement #14: City Defense Projects
    defenseProjects?: string[]; // IDs of built defense projects
    // Improvement #15: Cultural Borders
    culture?: number;           // Accumulated culture
    borderTiles?: string[];     // Tile IDs owned by this city
}

export interface Building {
    id: string;
    type:
    | 'barracks' | 'market' | 'farm' | 'mine' | 'library' | 'wall'
    // Phase 3: Extended building types
    | 'granary' | 'monument' | 'shrine' | 'temple' | 'forge' | 'workshop'
    | 'walls' | 'castle' | 'university' | 'bank' | 'theater' | 'aqueduct'
    | 'hospital' | 'palace';
    name: string;
    level: number;
    maintenanceCost: number; // Improvement #12
    maxLevel?: number; // Improvement #3
    specialistSlots?: number; // Improvement #2
    assignedSpecialists?: number; // Improvement #2
    specialistType?: 'scientist' | 'merchant' | 'worker'; // Improvement #2
}

export interface Unit {
    id: string;
    // Improvement #18, #26, #27, #49: Added support, naval, aerial, and spy unit types
    type: 'warrior' | 'archer' | 'settler' | 'scout' | 'hero' | 'knight' | 'crossbowman' | 'ranger' | 'healer' | 'banner_bearer' | 'catapult' | 'spy' | 'galley' | 'frigate' | 'griffin_rider';
    name: string;
    playerId: string;
    tileId: string;
    level: number; // Improvement #16
    experience: number; // Improvement #16
    stats: {
        attack: number;
        defense: number;
        movement: number;
        range: number;
        health: number;
        maxHealth: number;
    };
    movesLeft: number;
    isAutoExploring?: boolean; // Improvement #51
    isFortified?: boolean;     // Improvement #30 (Old Fortify)
    stance?: 'normal' | 'aggressive' | 'defensive'; // Improvement #30 (Formations)
    promotions?: string[];     // Improvement #14
    isStealthed?: boolean;     // Improvement #22 (Ambush Invisibility)
    morale?: number;           // Improvement #23 (0-100, affects combat effectiveness)
    // Improvement #19: Equipment Slots
    equipment?: {
        weapon?: Equipment;
        armor?: Equipment;
        accessory?: Equipment;
    };
}

// Improvement #19: Equipment Interface
export interface Equipment {
    id: string;
    name: string;
    slot: 'weapon' | 'armor' | 'accessory';
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
    bonuses: {
        attack?: number;
        defense?: number;
        health?: number;
        movement?: number;
    };
    icon: string;
}

export interface Hero extends Unit {
    heroClass: 'commander' | 'mage' | 'ranger';
    level: number;
    experience: number;
    skills: string[];
}

// Combat Types
export interface Ability {
    id: string;
    name: string;
    description: string;
    manaCost: number;
    actionPointCost: number;
    range: number;
    cooldown: number;
    currentCooldown: number;
    effect: 'damage' | 'heal' | 'buff' | 'debuff';
    value: number; // Damage amount, heal amount, etc.
    targetType: 'single' | 'area' | 'self';
    areaRadius?: number;
}

export interface CombatUnit extends Unit {
    currentActionPoints: number;
    maxActionPoints: number;
    initiative: number;
    isDefending: boolean;
    position: HexCoordinate; // Local combat grid coordinates
    abilities: Ability[];
    currentMana: number;
    maxMana: number;
}

export interface CombatState {
    isActive: boolean;
    turn: number;
    units: CombatUnit[];
    currentUnitId: string | null;
    log: string[];
    gridSize: number; // Radius of combat arena
    tiles: Record<string, HexTile>;
    visualEvents?: {
        id: string;
        type: 'damage' | 'heal' | 'miss';
        value: number;
        targetId: string;
    }[];
}

export interface Technology {
    id: string;
    name: string;
    description: string;
    cost: number;
    prerequisites: readonly string[];
    category: 'military' | 'magic' | 'economy';
    exclusiveWith?: string[]; // Improvement #65
}

export interface ResearchState {
    availableTechs: Technology[];
    researchedTechIds: string[];
    lockedTechIds: string[]; // Improvement #65
    currentResearchId: string | null;
    researchProgress: number; // Current accumulated points for the active research
}

export interface Quest {
    id: string;
    title: string;
    description: string;
    objectives: {
        type: 'build' | 'recruit' | 'defeat' | 'research';
        targetId: string; // Identifier for the building/unit/tech/enemy
        current: number;
        required: number;
    }[];
    rewards: {
        resource?: Partial<PlayerResource>;
        techUnlock?: string;
    };
    isCompleted: boolean;
    isClaimed: boolean;
}
