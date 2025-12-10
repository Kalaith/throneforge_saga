export interface HexCoordinate {
    q: number;
    r: number;
    s: number;
}

export interface TerrainType {
    type: 'plains' | 'forest' | 'mountain' | 'water' | 'desert' | 'snow';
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

export interface Building {
    id: string;
    type: 'barracks' | 'market' | 'farm' | 'mine' | 'library' | 'wall';
    name: string;
    level: number;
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
}

export interface Unit {
    id: string;
    type: 'warrior' | 'archer' | 'settler' | 'scout' | 'hero';
    name: string;
    playerId: string;
    tileId: string;
    stats: {
        attack: number;
        defense: number;
        movement: number;
        range: number;
        health: number;
        maxHealth: number;
    };
    movesLeft: number;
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
}

export interface Technology {
    id: string;
    name: string;
    description: string;
    cost: number;
    prerequisites: readonly string[];
    category: 'military' | 'magic' | 'economy';
}

export interface ResearchState {
    availableTechs: Technology[];
    researchedTechIds: string[];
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
